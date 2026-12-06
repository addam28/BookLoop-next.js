const mongoose = require('mongoose');
const Order = require('../models/Order');
const OrderMessage = require('../models/OrderMessage');
const { createNotification } = require('../utils/notificationService');

const PARTICIPANT_FIELDS = 'name email department semester university studentId avatar';

function validatePickupPayload(body = {}) {
  const src = body.pickupDetails && typeof body.pickupDetails === 'object' ? body.pickupDetails : body;
  const location = typeof src.location === 'string'
    ? src.location.trim()
    : typeof body.meetupLocation === 'string'
    ? body.meetupLocation.trim()
    : '';
  const instructions = typeof src.instructions === 'string' ? src.instructions.trim() : '';
  const pickupDate = typeof src.pickupDate === 'string' ? src.pickupDate.trim() : '';
  const pickupTime = typeof src.pickupTime === 'string' ? src.pickupTime.trim() : '';
  const additionalMessage =
    typeof src.additionalMessage === 'string'
      ? src.additionalMessage.trim()
      : typeof src.message === 'string'
      ? src.message.trim()
      : '';

  if (!location) {
    return { valid: false, error: 'Pickup location is required.' };
  }
  if (location.length > 250) {
    return { valid: false, error: 'Pickup location cannot exceed 250 characters.' };
  }
  if (instructions.length > 600 || additionalMessage.length > 1000) {
    return { valid: false, error: 'Pickup instructions or message is too long.' };
  }
  if (pickupDate.length > 60 || pickupTime.length > 60) {
    return { valid: false, error: 'Pickup date or time is too long.' };
  }

  return {
    valid: true,
    pickupDetails: {
      location,
      instructions,
      pickupDate,
      pickupTime,
      additionalMessage
    }
  };
}

function buildPickupMessageText(pickupDetails = {}, isUpdate = false) {
  const parts = [
    isUpdate ? 'Pickup details updated:' : 'Your book is ready for pickup.',
    `Location: ${pickupDetails.location}`
  ];
  if (pickupDetails.pickupDate) parts.push(`Date: ${pickupDetails.pickupDate}`);
  if (pickupDetails.pickupTime) parts.push(`Time: ${pickupDetails.pickupTime}`);
  if (pickupDetails.instructions) parts.push(`Instructions: ${pickupDetails.instructions}`);
  if (pickupDetails.additionalMessage) parts.push(pickupDetails.additionalMessage);
  return parts.join(' | ');
}

async function createPickupMessageAndNotify({
  order,
  sellerId,
  sellerName,
  bookTitle,
  pickupDetails,
  isUpdate = false
}) {
  const msgDoc = await OrderMessage.create({
    orderId: order._id,
    senderId: sellerId,
    receiverId: order.buyer,
    message: buildPickupMessageText(pickupDetails, isUpdate),
    messageType: 'pickup_details',
    pickupDetails,
    isRead: false
  });

  const whenParts = [pickupDetails.pickupDate, pickupDetails.pickupTime].filter(Boolean).join(' at ');
  await createNotification({
    recipient: order.buyer,
    type: 'order_pickup_ready',
    title: isUpdate ? 'Order Pickup Details Updated' : 'Book Ready for Pickup',
    message: `${sellerName || 'Seller'} ${
      isUpdate ? 'updated pickup details' : 'shared pickup details'
    } for "${bookTitle || 'your order'}": ${pickupDetails.location}${whenParts ? ` (${whenParts})` : ''}.`,
    link: `/orders/${order._id}#order-chat`,
    relatedModel: 'Order',
    relatedId: order._id,
    eventKey: `order-pickup:${order._id}:${msgDoc._id}`
  });

  return msgDoc;
}

async function loadOrderWithParticipants(orderId, currentUserId) {
  if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
    return { error: { status: 400, message: 'Invalid order ID format.' } };
  }

  const order = await Order.findById(orderId)
    .populate('buyer', PARTICIPANT_FIELDS)
    .populate('seller', PARTICIPANT_FIELDS)
    .populate('book', 'title author price image condition')
    .lean();

  if (!order) {
    return { error: { status: 404, message: 'Order not found.' } };
  }

  const uid = currentUserId.toString();
  const buyerId = (order.buyer?._id || order.buyer || '').toString();
  const sellerId = (order.seller?._id || order.seller || '').toString();

  if (uid !== buyerId && uid !== sellerId) {
    return {
      error: {
        status: 403,
        message: 'Access denied. Only the buyer or seller of this order can access its messages.'
      }
    };
  }

  return { order, isBuyer: uid === buyerId, isSeller: uid === sellerId };
}

/**
 * @desc    Fetch order-specific messages (supports incremental polling via ?after=<ISO>)
 * @route   GET /api/orders/:id/messages
 * @access  Private (Buyer or Seller of order only)
 */
const getOrderMessages = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { after } = req.query;

    const { order, error } = await loadOrderWithParticipants(id, req.user._id);
    if (error) {
      return res.status(error.status).json({
        success: false,
        error: { message: error.message, statusCode: error.status }
      });
    }

    const filter = { orderId: order._id };
    let isIncremental = false;

    if (typeof after === 'string' && after.trim()) {
      const afterDate = new Date(after.trim());
      if (!Number.isNaN(afterDate.getTime())) {
        filter.createdAt = { $gt: afterDate };
        isIncremental = true;
      }
    }

    const [messages, unreadCount] = await Promise.all([
      OrderMessage.find(filter)
        .populate('senderId', PARTICIPANT_FIELDS)
        .populate('receiverId', PARTICIPANT_FIELDS)
        .sort({ createdAt: 1 })
        .lean(),
      OrderMessage.countDocuments({
        orderId: order._id,
        receiverId: req.user._id,
        isRead: false
      })
    ]);

    res.status(200).json({
      success: true,
      orderId: order._id,
      isIncremental,
      unreadCount,
      pickupDetails: order.pickupDetails || null,
      messages
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Send a permanent message linked strictly to this order
 * @route   POST /api/orders/:id/messages
 * @access  Private (Buyer or Seller of order only)
 */
const sendOrderMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const rawMessage = req.body?.message ?? req.body?.text;

    const { order, isBuyer, error } = await loadOrderWithParticipants(id, req.user._id);
    if (error) {
      return res.status(error.status).json({
        success: false,
        error: { message: error.message, statusCode: error.status }
      });
    }

    const cleanMessage = typeof rawMessage === 'string' ? rawMessage.trim() : '';
    if (!cleanMessage) {
      return res.status(400).json({
        success: false,
        error: { message: 'Message cannot be empty.', statusCode: 400 }
      });
    }
    if (cleanMessage.length > 2000) {
      return res.status(400).json({
        success: false,
        error: { message: 'Message cannot exceed 2000 characters.', statusCode: 400 }
      });
    }

    const buyerId = order.buyer?._id || order.buyer;
    const sellerId = order.seller?._id || order.seller;
    const receiverId = isBuyer ? sellerId : buyerId;

    const created = await OrderMessage.create({
      orderId: order._id,
      senderId: req.user._id,
      receiverId,
      message: cleanMessage,
      messageType: 'text',
      isRead: false
    });

    const populated = await OrderMessage.findById(created._id)
      .populate('senderId', PARTICIPANT_FIELDS)
      .populate('receiverId', PARTICIPANT_FIELDS)
      .lean();

    const bookTitle = order.book?.title || 'your order';
    await createNotification({
      recipient: receiverId,
      type: 'order_message',
      title: `New Message from ${req.user.name}`,
      message: `${req.user.name} (${isBuyer ? 'Buyer' : 'Seller'}) on "${bookTitle}": ${cleanMessage.slice(0, 120)}${cleanMessage.length > 120 ? '...' : ''}`,
      link: `/orders/${order._id}#order-chat`,
      relatedModel: 'Order',
      relatedId: order._id,
      eventKey: `order-msg:${created._id}`
    });

    res.status(201).json({
      success: true,
      message: populated,
      data: populated
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Mark incoming messages on an order as read for the authenticated participant
 * @route   PATCH /api/orders/:id/messages/read
 * @access  Private (Buyer or Seller of order only)
 */
const markOrderMessagesRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { order, error } = await loadOrderWithParticipants(id, req.user._id);
    if (error) {
      return res.status(error.status).json({
        success: false,
        error: { message: error.message, statusCode: error.status }
      });
    }

    const now = new Date();
    const result = await OrderMessage.updateMany(
      { orderId: order._id, receiverId: req.user._id, isRead: false },
      { $set: { isRead: true, readAt: now } }
    );

    res.status(200).json({
      success: true,
      modifiedCount: result.modifiedCount || 0,
      unreadCount: 0
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getOrderMessages,
  sendOrderMessage,
  markOrderMessagesRead,
  validatePickupPayload,
  buildPickupMessageText,
  createPickupMessageAndNotify
};
