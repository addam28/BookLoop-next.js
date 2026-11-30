const Order = require('../models/Order');
const Book = require('../models/Book');
const Cart = require('../models/Cart');
const mongoose = require('mongoose');

const USER_SAFE_FIELDS = 'name email department semester university studentId avatar';

/**
 * @desc    Create a demo order for a book (with availability validation & atomic updates)
 * @route   POST /api/orders
 * @access  Private (Buyer)
 */
const createOrder = async (req, res, next) => {
  let session = null;
  let useTransaction = false;

  try {
    const { bookId } = req.body;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Valid bookId is required.', statusCode: 400 }
      });
    }

    // Try starting a session for replica sets / transactions
    try {
      session = await mongoose.startSession();
      session.startTransaction();
      useTransaction = true;
    } catch (e) {
      // Standalone MongoDB without replica set does not support sessions/transactions
      session = null;
      useTransaction = false;
    }

    const queryOpts = useTransaction ? { session } : {};

    // 1. Verify book availability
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

    // 2. Prevent purchasing own listing
    if (book.seller.toString() === req.user._id.toString()) {
      if (useTransaction) await session.abortTransaction();
      return res.status(400).json({
        success: false,
        error: { message: 'You cannot purchase your own book listing.', statusCode: 400 }
      });
    }

    // 3. Create the demo order
    const orderData = {
      buyer: req.user._id,
      seller: book.seller,
      book: book._id,
      amount: book.price,
      status: 'pending' // Demo order awaiting campus handover / payment
    };

    const order = new Order(orderData);
    await order.save(queryOpts);

    // 4. Mark book as sold only AFTER order creation succeeds
    book.status = 'sold';
    await book.save(queryOpts);

    // 5. Remove from buyer's cart if present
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

    res.status(201).json({
      success: true,
      message: 'Demo order placed successfully. Coordinate with the student seller for campus handover.',
      data: populatedOrder
    });
  } catch (error) {
    if (useTransaction && session) {
      await session.abortTransaction();
    }
    next(error);
  } finally {
    if (session) {
      session.endSession();
    }
  }
};

/**
 * @desc    Get all purchases made by the authenticated user
 * @route   GET /api/orders/my-orders
 * @access  Private (Buyer)
 */
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('seller', USER_SAFE_FIELDS)
      .populate('book')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all sales completed or pending for the authenticated seller
 * @route   GET /api/orders/sales
 * @access  Private (Seller)
 */
const getMySales = async (req, res, next) => {
  try {
    const sales = await Order.find({ seller: req.user._id })
      .populate('buyer', USER_SAFE_FIELDS)
      .populate('book')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: sales.length,
      data: sales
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

    // Security check: Only the buyer or seller can view the private order details
    const currentUserId = req.user._id.toString();
    const isBuyer = order.buyer._id.toString() === currentUserId;
    const isSeller = order.seller._id.toString() === currentUserId;

    if (!isBuyer && !isSeller) {
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied. You do not have permission to view this order.', statusCode: 403 }
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getMySales,
  getOrderById
};
