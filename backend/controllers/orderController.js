const mongoose = require('mongoose');
const Order = require('../models/Order');
const Book = require('../models/Book');
const Cart = require('../models/Cart');
const OrderMessage = require('../models/OrderMessage');
const { createNotification } = require('../utils/notificationService');
const {
  validatePickupPayload,
  createPickupMessageAndNotify
} = require('./orderMessageController');

const USER_SAFE_FIELDS = 'name email department semester university studentId avatar';

const ORDER_STATUS_LABELS = {
  pending: 'Order Placed',
  confirmed: 'Seller Confirmed',
  ready_for_pickup: 'Ready for Pickup',
  completed: 'Completed',
  cancelled: 'Cancelled',
  rejected: 'Rejected'
};

// Allowed order transitions & authorized role ('seller' | 'buyer' | 'either')
const ORDER_TRANSITIONS = {
  pending: {
    confirmed: 'seller',
    rejected: 'seller',
    cancelled: 'buyer'
  },
  confirmed: {
    ready_for_pickup: 'seller',
    cancelled: 'either'
  },
  ready_for_pickup: {
    completed: 'either',
    cancelled: 'either'
  },
  completed: {},
  cancelled: {},
  rejected: {}
};

function resolveOrderTimeline(orderDoc) {
  if (!orderDoc) return orderDoc;
  const plain = typeof orderDoc.toObject === 'function' ? orderDoc.toObject() : { ...orderDoc };

  if (!Array.isArray(plain.timeline) || plain.timeline.length === 0) {
    const history = [
      {
        status: 'pending',
        label: ORDER_STATUS_LABELS.pending,
        note: 'Order placed and awaiting seller confirmation.',
        timestamp: plain.createdAt
      }
    ];
    if (plain.status && plain.status !== 'pending') {
      history.push({
        status: plain.status,
        label: ORDER_STATUS_LABELS[plain.status] || plain.status,
        note: `Order marked as ${ORDER_STATUS_LABELS[plain.status] || plain.status}.`,
        timestamp: plain.updatedAt || plain.createdAt
      });
    }
    plain.timeline = history;
  }

  plain.statusLabel = ORDER_STATUS_LABELS[plain.status] || plain.status;
  return plain;
}

async function attachOrderMessageMeta(ordersList, userId) {
  const list = Array.isArray(ordersList) ? ordersList : [];
  if (list.length === 0 || !userId) return list;

  const orderIds = list.map((o) => o._id).filter(Boolean);
  const [unreadAgg, lastMsgAgg] = await Promise.all([
    OrderMessage.aggregate([
      {
        $match: {
          orderId: { $in: orderIds },
          receiverId: new mongoose.Types.ObjectId(userId),
          isRead: false
        }
      },
      { $group: { _id: '$orderId', count: { $sum: 1 } } }
    ]),
    OrderMessage.aggregate([
      { $match: { orderId: { $in: orderIds } } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$orderId',
          message: { $first: '$message' },
          messageType: { $first: '$messageType' },
          createdAt: { $first: '$createdAt' }
        }
      }
    ])
  ]);

  const unreadMap = new Map(unreadAgg.map((r) => [r._id.toString(), r.count]));
  const lastMsgMap = new Map(lastMsgAgg.map((r) => [r._id.toString(), r]));

  return list.map((ord) => {
    const key = ord._id?.toString();
    const last = lastMsgMap.get(key) || null;
    return {
      ...ord,
      unreadMessageCount: unreadMap.get(key) || 0,
      lastMessage: last
        ? { message: last.message, messageType: last.messageType, createdAt: last.createdAt }
        : null
    };
  });
}

/**
 * @desc    Create a new order for a book (with availability validation & transaction safety)
 * @route   POST /api/orders
 * @access  Private (Buyer)
 */
const createOrder = async (req, res, next) => {
  let session = null;
  let useTransaction = false;

  try {
    const { bookId, meetupLocation } = req.body;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Valid bookId is required.', statusCode: 400 }
      });
    }

    try {
      session = await mongoose.startSession();
      session.startTransaction();
      useTransaction = true;
    } catch {
      session = null;
      useTransaction = false;
    }

    const queryOpts = useTransaction ? { session } : {};

    const book = await Book.findById(bookId, null, queryOpts);
    if (!book) {
      if (useTransaction) await session.abortTransaction();
      return res.status(404).json({
        success: false,
        error: { message: 'Book not found.', statusCode: 404 }
      });
    }

    if (book.status !== 'active') {
      if (useTransaction) await session.abortTransaction();
      return res.status(400).json({
        success: false,
        error: { message: 'This book has already been sold or is unavailable.', statusCode: 400 }
      });
    }

    if (book.seller.toString() === req.user._id.toString()) {
      if (useTransaction) await session.abortTransaction();
      return res.status(400).json({
        success: false,
        error: { message: 'You cannot purchase your own book listing.', statusCode: 400 }
      });
    }

    const resolvedLocation =
      (meetupLocation && meetupLocation.trim()) ||
      book.meetupLocation ||
      'Central University Library';

    const order = new Order({
      buyer: req.user._id,
      seller: book.seller,
      book: book._id,
      amount: book.price,
      status: 'pending',
      meetupLocation: resolvedLocation,
      timeline: [
        {
          status: 'pending',
          label: ORDER_STATUS_LABELS.pending,
          note: `Order placed by ${req.user.name}.`,
          updatedBy: req.user._id,
          timestamp: new Date()
        }
      ]
    });
    await order.save(queryOpts);

    book.status = 'sold';
    await book.save(queryOpts);

    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { items: { book: book._id } } },
      queryOpts
    );

    if (useTransaction) {
      await session.commitTransaction();
    }

    const populatedOrder = await Order.findById(order._id)
      .populate('buyer', USER_SAFE_FIELDS)
      .populate('seller', USER_SAFE_FIELDS)
      .populate('book');

    const resolvedOrder = resolveOrderTimeline(populatedOrder);

    await createNotification({
      recipient: book.seller,
      type: 'order_received',
      title: 'New Book Order Received',
      message: `${req.user.name} ordered "${book.title}" for ₹${book.price}. Confirm the order to coordinate pickup.`,
      link: `/orders/${order._id}`,
      relatedModel: 'Order',
      relatedId: order._id,
      eventKey: `order-received:${order._id}`
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully. Coordinate with the student seller for campus handover.',
      data: resolvedOrder,
      order: resolvedOrder
    });
  } catch (error) {
    if (useTransaction && session) {
      await session.abortTransaction().catch(() => {});
    }
    next(error);
  } finally {
    if (session) {
      session.endSession();
    }
  }
};

/**
 * @desc    Get all purchases made by the authenticated buyer
 * @route   GET /api/orders/my-orders
 * @access  Private (Buyer)
 */
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('buyer', USER_SAFE_FIELDS)
      .populate('seller', USER_SAFE_FIELDS)
      .populate('book')
      .sort({ createdAt: -1 })
      .lean();

    const formatted = await attachOrderMessageMeta(orders.map(resolveOrderTimeline), req.user._id);

    res.status(200).json({
      success: true,
      count: formatted.length,
      data: formatted,
      orders: formatted
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all sales for the authenticated seller
 * @route   GET /api/orders/sales
 * @access  Private (Seller)
 */
const getMySales = async (req, res, next) => {
  try {
    const sales = await Order.find({ seller: req.user._id })
      .populate('buyer', USER_SAFE_FIELDS)
      .populate('seller', USER_SAFE_FIELDS)
      .populate('book')
      .sort({ createdAt: -1 })
      .lean();

    const formatted = await attachOrderMessageMeta(sales.map(resolveOrderTimeline), req.user._id);

    res.status(200).json({
      success: true,
      count: formatted.length,
      data: formatted,
      sales: formatted
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single order details by ID (buyer or seller only)
 * @route   GET /api/orders/:id
 * @access  Private (Participants only)
 */
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid order ID format.', statusCode: 400 }
      });
    }

    const order = await Order.findById(id)
      .populate('buyer', USER_SAFE_FIELDS)
      .populate('seller', USER_SAFE_FIELDS)
      .populate('book');

    if (!order) {
      return res.status(404).json({
        success: false,
        error: { message: 'Order not found.', statusCode: 404 }
      });
    }

    const currentUserId = req.user._id.toString();
    const isBuyer = order.buyer?._id?.toString() === currentUserId;
    const isSeller = order.seller?._id?.toString() === currentUserId;

    if (!isBuyer && !isSeller) {
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied. You do not have permission to view this order.', statusCode: 403 }
      });
    }

    const [formatted] = await attachOrderMessageMeta([resolveOrderTimeline(order)], req.user._id);

    res.status(200).json({
      success: true,
      data: formatted,
      order: formatted
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update order tracking status with strict role & transition validation
 * @route   PATCH /api/orders/:id/status
 * @access  Private (Authorized Buyer or Seller only)
 */
const updateOrderStatus = async (req, res, next) => {
  let session = null;
  let useTransaction = false;

  try {
    const { id } = req.params;
    const { status: rawStatus, note, reason } = req.body;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid order ID format.', statusCode: 400 }
      });
    }

    const nextStatus = typeof rawStatus === 'string' ? rawStatus.trim().toLowerCase() : '';
    if (!nextStatus || !ORDER_STATUS_LABELS[nextStatus]) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Invalid status. Allowed values: ${Object.keys(ORDER_STATUS_LABELS).join(', ')}.`,
          statusCode: 400
        }
      });
    }

    try {
      session = await mongoose.startSession();
      session.startTransaction();
      useTransaction = true;
    } catch {
      session = null;
      useTransaction = false;
    }

    const queryOpts = useTransaction ? { session } : {};

    const order = await Order.findById(id, null, queryOpts);
    if (!order) {
      if (useTransaction) await session.abortTransaction();
      return res.status(404).json({
        success: false,
        error: { message: 'Order not found.', statusCode: 404 }
      });
    }

    const currentUserId = req.user._id.toString();
    const isBuyer = order.buyer.toString() === currentUserId;
    const isSeller = order.seller.toString() === currentUserId;

    if (!isBuyer && !isSeller) {
      if (useTransaction) await session.abortTransaction();
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied. You cannot update another user’s order.', statusCode: 403 }
      });
    }

    const allowedForCurrent = ORDER_TRANSITIONS[order.status] || {};
    const requiredRole = allowedForCurrent[nextStatus];

    if (!requiredRole) {
      if (useTransaction) await session.abortTransaction();
      return res.status(400).json({
        success: false,
        error: {
          message: `Invalid status transition from "${ORDER_STATUS_LABELS[order.status] || order.status}" to "${ORDER_STATUS_LABELS[nextStatus]}".`,
          statusCode: 400
        }
      });
    }

    if (
      (requiredRole === 'seller' && !isSeller) ||
      (requiredRole === 'buyer' && !isBuyer)
    ) {
      if (useTransaction) await session.abortTransaction();
      return res.status(403).json({
        success: false,
        error: {
          message: `Only the ${requiredRole} can move this order to "${ORDER_STATUS_LABELS[nextStatus]}".`,
          statusCode: 403
        }
      });
    }

    // Validate mandatory pickup details when moving to Ready for Pickup
    let validatedPickup = null;
    if (nextStatus === 'ready_for_pickup') {
      const check = validatePickupPayload(req.body);
      if (!check.valid) {
        if (useTransaction) await session.abortTransaction();
        return res.status(400).json({
          success: false,
          error: { message: check.error, statusCode: 400 }
        });
      }
      validatedPickup = check.pickupDetails;
    }

    // Backfill initial timeline step if legacy order had none
    if (!Array.isArray(order.timeline) || order.timeline.length === 0) {
      order.timeline = [
        {
          status: 'pending',
          label: ORDER_STATUS_LABELS.pending,
          note: 'Order placed.',
          updatedBy: order.buyer,
          timestamp: order.createdAt || new Date()
        }
      ];
    }

    const transitionNote =
      validatedPickup?.additionalMessage ||
      (validatedPickup ? `Ready for pickup at ${validatedPickup.location}` : '') ||
      (note && note.trim()) ||
      (reason && reason.trim()) ||
      `Updated to ${ORDER_STATUS_LABELS[nextStatus]} by ${isSeller ? 'seller' : 'buyer'}.`;

    order.status = nextStatus;
    if (validatedPickup) {
      order.meetupLocation = validatedPickup.location;
      order.pickupDetails = {
        ...validatedPickup,
        updatedBy: req.user._id,
        updatedAt: new Date()
      };
    }
    if ((nextStatus === 'cancelled' || nextStatus === 'rejected') && (reason || note)) {
      order.cancellationReason = (reason || note).trim();
    }

    order.timeline.push({
      status: nextStatus,
      label: ORDER_STATUS_LABELS[nextStatus],
      note: transitionNote,
      updatedBy: req.user._id,
      timestamp: new Date()
    });

    await order.save(queryOpts);

    // Restore book availability if order is cancelled or rejected
    if (nextStatus === 'cancelled' || nextStatus === 'rejected') {
      await Book.findByIdAndUpdate(order.book, { status: 'active' }, queryOpts);
    }

    if (useTransaction) {
      await session.commitTransaction();
    }

    const populatedOrder = await Order.findById(order._id)
      .populate('buyer', USER_SAFE_FIELDS)
      .populate('seller', USER_SAFE_FIELDS)
      .populate('book');

    const [resolvedOrder] = await attachOrderMessageMeta(
      [resolveOrderTimeline(populatedOrder)],
      req.user._id
    );
    const bookTitle = populatedOrder?.book?.title || 'your book';
    const recipientId = isSeller ? order.buyer : order.seller;

    if (nextStatus === 'ready_for_pickup' && validatedPickup) {
      await createPickupMessageAndNotify({
        order,
        sellerId: req.user._id,
        sellerName: req.user.name,
        bookTitle,
        pickupDetails: validatedPickup,
        isUpdate: false
      });
    } else if (nextStatus === 'confirmed') {
      await createNotification({
        recipient: order.buyer,
        type: 'order_confirmed',
        title: 'Order Confirmed by Seller',
        message: `Your order for "${bookTitle}" has been confirmed by ${req.user.name}.`,
        link: `/orders/${order._id}`,
        relatedModel: 'Order',
        relatedId: order._id,
        eventKey: `order-status:${order._id}:confirmed`
      });
    } else {
      await createNotification({
        recipient: recipientId,
        type: 'order_status_changed',
        title: `Order ${ORDER_STATUS_LABELS[nextStatus]}`,
        message: `Order for "${bookTitle}" is now marked as ${ORDER_STATUS_LABELS[nextStatus]}.`,
        link: `/orders/${order._id}`,
        relatedModel: 'Order',
        relatedId: order._id,
        eventKey: `order-status:${order._id}:${nextStatus}`
      });
    }

    res.status(200).json({
      success: true,
      message: `Order status updated to ${ORDER_STATUS_LABELS[nextStatus]}.`,
      data: resolvedOrder,
      order: resolvedOrder
    });
  } catch (error) {
    if (useTransaction && session) {
      await session.abortTransaction().catch(() => {});
    }
    next(error);
  } finally {
    if (session) {
      session.endSession();
    }
  }
};

/**
 * @desc    Seller analytics dashboard data (strictly scoped to req.user._id)
 * @route   GET /api/orders/seller-analytics
 * @access  Private (Seller)
 */
const getSellerAnalytics = async (req, res, next) => {
  try {
    const sellerId = req.user._id;

    const [sellerBooks, sellerOrders] = await Promise.all([
      Book.find({ seller: sellerId }).sort({ createdAt: -1 }).lean(),
      Order.find({ seller: sellerId })
        .populate('buyer', USER_SAFE_FIELDS)
        .populate('book', 'title author category price image condition status averageRating reviewCount')
        .sort({ createdAt: -1 })
        .lean()
    ]);

    const completedOrders = sellerOrders.filter((o) => o.status === 'completed');
    const pendingOrders = sellerOrders.filter((o) =>
      ['pending', 'confirmed', 'ready_for_pickup'].includes(o.status)
    );

    // Calculate revenue strictly from completed orders
    const totalRevenue = completedOrders.reduce(
      (sum, o) => sum + (Number(o.amount) || 0),
      0
    );

    // Monthly sales breakdown from completed orders
    const monthBuckets = new Map();
    const now = new Date();
    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      monthBuckets.set(key, { monthKey: key, month: label, revenue: 0, sales: 0 });
    }

    for (const ord of completedOrders) {
      const dt = new Date(ord.updatedAt || ord.createdAt);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const label = dt.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      if (!monthBuckets.has(key)) {
        monthBuckets.set(key, { monthKey: key, month: label, revenue: 0, sales: 0 });
      }
      const bucket = monthBuckets.get(key);
      bucket.revenue += Number(ord.amount) || 0;
      bucket.sales += 1;
    }

    const monthlySales = Array.from(monthBuckets.values()).sort((a, b) =>
      a.monthKey.localeCompare(b.monthKey)
    );

    // Book-wise sales performance
    const bookPerfMap = new Map();
    for (const b of sellerBooks) {
      bookPerfMap.set(b._id.toString(), {
        bookId: b._id,
        title: b.title,
        category: b.category,
        price: b.price,
        status: b.status,
        averageRating: b.averageRating || 0,
        reviewCount: b.reviewCount || 0,
        salesCount: 0,
        revenue: 0,
        pendingOrdersCount: 0
      });
    }

    for (const ord of sellerOrders) {
      const bId = ord.book?._id?.toString() || ord.book?.toString();
      if (!bId) continue;
      if (!bookPerfMap.has(bId)) {
        bookPerfMap.set(bId, {
          bookId: bId,
          title: ord.book?.title || 'Book Listing',
          category: ord.book?.category || 'General',
          price: ord.amount,
          status: ord.book?.status || 'sold',
          averageRating: ord.book?.averageRating || 0,
          reviewCount: ord.book?.reviewCount || 0,
          salesCount: 0,
          revenue: 0,
          pendingOrdersCount: 0
        });
      }
      const entry = bookPerfMap.get(bId);
      if (ord.status === 'completed') {
        entry.salesCount += 1;
        entry.revenue += Number(ord.amount) || 0;
      } else if (['pending', 'confirmed', 'ready_for_pickup'].includes(ord.status)) {
        entry.pendingOrdersCount += 1;
      }
    }

    const bookPerformance = Array.from(bookPerfMap.values()).sort(
      (a, b) => b.revenue - a.revenue || b.salesCount - a.salesCount || b.pendingOrdersCount - a.pendingOrdersCount
    );

    const popularBooks = bookPerformance
      .filter((item) => item.salesCount > 0 || item.pendingOrdersCount > 0 || item.reviewCount > 0)
      .slice(0, 6);

    res.status(200).json({
      success: true,
      stats: {
        totalBooksListed: sellerBooks.length,
        activeListings: sellerBooks.filter((b) => b.status === 'active').length,
        totalBooksSold: completedOrders.length,
        pendingOrders: pendingOrders.length,
        totalRevenue
      },
      monthlySales,
      popularBooks,
      bookPerformance,
      recentOrders: await attachOrderMessageMeta(
        sellerOrders.slice(0, 10).map(resolveOrderTimeline),
        req.user._id
      )
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update pickup location / time / instructions for an order (Seller only)
 * @route   PATCH /api/orders/:id/pickup-details
 * @access  Private (Order Seller only)
 */
const updateOrderPickupDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid order ID format.', statusCode: 400 }
      });
    }

    const order = await Order.findById(id).populate('book', 'title');
    if (!order) {
      return res.status(404).json({
        success: false,
        error: { message: 'Order not found.', statusCode: 404 }
      });
    }

    if (order.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied. Only the seller can update pickup details.', statusCode: 403 }
      });
    }

    if (!['confirmed', 'ready_for_pickup'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Pickup details can only be updated while the order is Seller Confirmed or Ready for Pickup.',
          statusCode: 400
        }
      });
    }

    const check = validatePickupPayload(req.body);
    if (!check.valid) {
      return res.status(400).json({
        success: false,
        error: { message: check.error, statusCode: 400 }
      });
    }

    const validatedPickup = check.pickupDetails;
    order.meetupLocation = validatedPickup.location;
    order.pickupDetails = {
      ...validatedPickup,
      updatedBy: req.user._id,
      updatedAt: new Date()
    };
    await order.save();

    await createPickupMessageAndNotify({
      order,
      sellerId: req.user._id,
      sellerName: req.user.name,
      bookTitle: order.book?.title || 'your book',
      pickupDetails: validatedPickup,
      isUpdate: true
    });

    const populated = await Order.findById(order._id)
      .populate('buyer', USER_SAFE_FIELDS)
      .populate('seller', USER_SAFE_FIELDS)
      .populate('book');

    const [resolvedOrder] = await attachOrderMessageMeta(
      [resolveOrderTimeline(populated)],
      req.user._id
    );

    res.status(200).json({
      success: true,
      message: 'Pickup details updated and shared with buyer.',
      order: resolvedOrder,
      data: resolvedOrder
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getMySales,
  getOrderById,
  updateOrderStatus,
  updateOrderPickupDetails,
  getSellerAnalytics,
  ORDER_STATUS_LABELS,
  ORDER_TRANSITIONS
};
