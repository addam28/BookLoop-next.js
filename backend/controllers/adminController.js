const mongoose = require('mongoose');
const User = require('../models/User');
const Book = require('../models/Book');
const Order = require('../models/Order');
const Exchange = require('../models/Exchange');

const USER_SAFE_FIELDS = 'name email department semester university studentId avatar role createdAt';
const ALLOWED_USER_ROLES = ['user', 'admin'];
const ALLOWED_BOOK_STATUSES = ['active', 'sold'];
const ALLOWED_ORDER_STATUSES = ['pending', 'confirmed', 'ready_for_pickup', 'completed', 'cancelled', 'rejected'];
const ALLOWED_EXCHANGE_STATUSES = ['pending', 'accepted', 'rejected', 'completed', 'cancelled'];

/**
 * @desc    Get platform-wide admin dashboard statistics
 * @route   GET /api/admin/stats
 * @access  Private (Admin only)
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      adminUsers,
      totalBooks,
      activeBooks,
      soldBooks,
      totalOrders,
      pendingOrders,
      confirmedOrders,
      completedOrders,
      cancelledOrders,
      orderVolumeAgg,
      totalExchanges,
      pendingExchanges,
      acceptedExchanges,
      rejectedExchanges,
      completedExchanges,
      recentUsers,
      recentBooks,
      recentOrders
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'admin' }),
      Book.countDocuments(),
      Book.countDocuments({ status: 'active' }),
      Book.countDocuments({ status: 'sold' }),
      Order.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ status: 'confirmed' }),
      Order.countDocuments({ status: 'completed' }),
      Order.countDocuments({ status: 'cancelled' }),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, totalAmount: { $sum: '$amount' } } }
      ]),
      Exchange.countDocuments(),
      Exchange.countDocuments({ status: 'pending' }),
      Exchange.countDocuments({ status: 'accepted' }),
      Exchange.countDocuments({ status: 'rejected' }),
      Exchange.countDocuments({ status: 'completed' }),
      User.find().select(USER_SAFE_FIELDS).sort({ createdAt: -1 }).limit(5).lean(),
      Book.find()
        .populate('seller', 'name email university')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Order.find()
        .populate('buyer', 'name email')
        .populate('seller', 'name email')
        .populate('book', 'title price')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    const totalOrderVolume =
      orderVolumeAgg && orderVolumeAgg.length > 0 ? orderVolumeAgg[0].totalAmount : 0;

    res.status(200).json({
      success: true,
      stats: {
        users: {
          total: totalUsers,
          admins: adminUsers,
          students: Math.max(0, totalUsers - adminUsers)
        },
        books: {
          total: totalBooks,
          active: activeBooks,
          sold: soldBooks
        },
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          confirmed: confirmedOrders,
          completed: completedOrders,
          cancelled: cancelledOrders,
          totalVolume: totalOrderVolume
        },
        exchanges: {
          total: totalExchanges,
          pending: pendingExchanges,
          accepted: acceptedExchanges,
          rejected: rejectedExchanges,
          completed: completedExchanges
        }
      },
      recent: {
        users: recentUsers,
        books: recentBooks,
        orders: recentOrders
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch all registered users with listing counts
 * @route   GET /api/admin/users
 * @access  Private (Admin only)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { search, role } = req.query;
    const query = {};

    if (role && ALLOWED_USER_ROLES.includes(role.trim().toLowerCase())) {
      query.role = role.trim().toLowerCase();
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: regex },
        { email: regex },
        { university: regex },
        { department: regex }
      ];
    }

    const [users, bookCounts] = await Promise.all([
      User.find(query).select(USER_SAFE_FIELDS).sort({ createdAt: -1 }).lean(),
      Book.aggregate([{ $group: { _id: '$seller', count: { $sum: 1 } } }])
    ]);

    const countMap = new Map(
      bookCounts.map((entry) => [String(entry._id), entry.count])
    );

    const enrichedUsers = users.map((u) => ({
      ...u,
      listingsCount: countMap.get(String(u._id)) || 0
    }));

    res.status(200).json({
      success: true,
      total: enrichedUsers.length,
      users: enrichedUsers
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a user's role ('user' | 'admin')
 * @route   PATCH /api/admin/users/:id/role
 * @access  Private (Admin only)
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid user ID.', statusCode: 400 }
      });
    }

    if (!role || !ALLOWED_USER_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Role must be either "user" or "admin".', statusCode: 400 }
      });
    }

    if (id.toString() === req.user._id.toString() && role !== 'admin') {
      return res.status(400).json({
        success: false,
        error: { message: 'You cannot remove your own admin privileges.', statusCode: 400 }
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true }
    )
      .select(USER_SAFE_FIELDS)
      .lean();

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found.', statusCode: 404 }
      });
    }

    res.status(200).json({
      success: true,
      message: `User role updated to ${role}.`,
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a user account (self-deletion blocked)
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin only)
 */
const deleteUserByAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid user ID.', statusCode: 400 }
      });
    }

    if (id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        error: { message: 'You cannot delete your own active admin account.', statusCode: 400 }
      });
    }

    const deleted = await User.findByIdAndDelete(id).select(USER_SAFE_FIELDS).lean();
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found.', statusCode: 404 }
      });
    }

    res.status(200).json({
      success: true,
      message: `User "${deleted.name}" removed.`,
      user: deleted
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch all book listings across all sellers (active + sold)
 * @route   GET /api/admin/books
 * @access  Private (Admin only)
 */
const getAllBooksAdmin = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const query = {};

    if (status && ALLOWED_BOOK_STATUSES.includes(status.trim().toLowerCase())) {
      query.status = status.trim().toLowerCase();
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: regex },
        { author: regex },
        { ISBN: regex },
        { category: regex }
      ];
    }

    const books = await Book.find(query)
      .populate('seller', USER_SAFE_FIELDS)
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      total: books.length,
      books
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a book listing status ('active' | 'sold')
 * @route   PATCH /api/admin/books/:id/status
 * @access  Private (Admin only)
 */
const updateBookStatusAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid book ID.', statusCode: 400 }
      });
    }

    if (!status || !ALLOWED_BOOK_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Book status must be "active" or "sold".', statusCode: 400 }
      });
    }

    const book = await Book.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('seller', USER_SAFE_FIELDS)
      .lean();

    if (!book) {
      return res.status(404).json({
        success: false,
        error: { message: 'Book listing not found.', statusCode: 404 }
      });
    }

    res.status(200).json({
      success: true,
      message: `Book status updated to ${status}.`,
      book
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete any book listing (admin moderation)
 * @route   DELETE /api/admin/books/:id
 * @access  Private (Admin only)
 */
const deleteBookAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid book ID.', statusCode: 400 }
      });
    }

    const deleted = await Book.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: { message: 'Book listing not found.', statusCode: 404 }
      });
    }

    res.status(200).json({
      success: true,
      message: `Book listing "${deleted.title}" deleted.`,
      book: deleted
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch all platform orders
 * @route   GET /api/admin/orders
 * @access  Private (Admin only)
 */
const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};

    if (status && ALLOWED_ORDER_STATUSES.includes(status.trim().toLowerCase())) {
      query.status = status.trim().toLowerCase();
    }

    const orders = await Order.find(query)
      .populate('buyer', USER_SAFE_FIELDS)
      .populate('seller', USER_SAFE_FIELDS)
      .populate('book', 'title author price image condition category status')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      total: orders.length,
      orders
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an order status ('pending' | 'confirmed' | 'completed' | 'cancelled')
 * @route   PATCH /api/admin/orders/:id/status
 * @access  Private (Admin only)
 */
const updateOrderStatusAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid order ID.', statusCode: 400 }
      });
    }

    if (!status || !ALLOWED_ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Order status must be one of: ${ALLOWED_ORDER_STATUSES.join(', ')}.`,
          statusCode: 400
        }
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('buyer', USER_SAFE_FIELDS)
      .populate('seller', USER_SAFE_FIELDS)
      .populate('book', 'title author price image condition category status')
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        error: { message: 'Order not found.', statusCode: 404 }
      });
    }

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}.`,
      order
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch all platform book exchange requests
 * @route   GET /api/admin/exchanges
 * @access  Private (Admin only)
 */
const getAllExchangesAdmin = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};

    if (status && ALLOWED_EXCHANGE_STATUSES.includes(status.trim().toLowerCase())) {
      query.status = status.trim().toLowerCase();
    }

    const exchanges = await Exchange.find(query)
      .populate('requester', USER_SAFE_FIELDS)
      .populate('receiver', USER_SAFE_FIELDS)
      .populate('requestedBook', 'title author price image condition status')
      .populate('offeredBook', 'title author price image condition status')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      total: exchanges.length,
      exchanges
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an exchange request status ('pending' | 'accepted' | 'rejected' | 'completed')
 * @route   PATCH /api/admin/exchanges/:id/status
 * @access  Private (Admin only)
 */
const updateExchangeStatusAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid exchange ID.', statusCode: 400 }
      });
    }

    if (!status || !ALLOWED_EXCHANGE_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Exchange status must be one of: ${ALLOWED_EXCHANGE_STATUSES.join(', ')}.`,
          statusCode: 400
        }
      });
    }

    const exchange = await Exchange.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('requester', USER_SAFE_FIELDS)
      .populate('receiver', USER_SAFE_FIELDS)
      .populate('requestedBook', 'title author price image condition status')
      .populate('offeredBook', 'title author price image condition status')
      .lean();

    if (!exchange) {
      return res.status(404).json({
        success: false,
        error: { message: 'Exchange request not found.', statusCode: 404 }
      });
    }

    res.status(200).json({
      success: true,
      message: `Exchange status updated to ${status}.`,
      exchange
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  deleteUserByAdmin,
  getAllBooksAdmin,
  updateBookStatusAdmin,
  deleteBookAdmin,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  getAllExchangesAdmin,
  updateExchangeStatusAdmin
};
