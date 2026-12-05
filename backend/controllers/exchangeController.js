const mongoose = require('mongoose');
const Exchange = require('../models/Exchange');
const Book = require('../models/Book');
const { createNotification } = require('../utils/notificationService');

const USER_SAFE_FIELDS = 'name email department semester university avatar';

const EXCHANGE_TRANSITIONS = {
  pending: {
    accepted: 'receiver',
    rejected: 'receiver',
    cancelled: 'requester'
  },
  accepted: {
    completed: 'either',
    cancelled: 'either'
  },
  rejected: {},
  completed: {},
  cancelled: {}
};

/**
 * @desc    Create an exchange request for an exchange-enabled book
 * @route   POST /api/exchanges
 * @access  Private (Requester)
 */
const createExchange = async (req, res, next) => {
  try {
    const { requestedBookId, offeredBookId, message } = req.body;

    if (!requestedBookId || !mongoose.Types.ObjectId.isValid(requestedBookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Valid requestedBookId is required.', statusCode: 400 }
      });
    }

    const requestedBook = await Book.findById(requestedBookId);
    if (!requestedBook) {
      return res.status(404).json({
        success: false,
        error: { message: 'Target book for exchange not found.', statusCode: 404 }
      });
    }

    if (requestedBook.status !== 'active') {
      return res.status(400).json({
        success: false,
        error: { message: 'Target book is no longer available for exchange.', statusCode: 400 }
      });
    }

    if (!requestedBook.availableForExchange) {
      return res.status(400).json({
        success: false,
        error: { message: 'Seller has not enabled exchange for this book.', statusCode: 400 }
      });
    }

    if (requestedBook.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        error: { message: 'You cannot request an exchange for your own book.', statusCode: 400 }
      });
    }

    // Prevent requesting a book that already has an accepted swap in progress
    const conflictingAccepted = await Exchange.findOne({
      requestedBook: requestedBook._id,
      status: 'accepted'
    });
    if (conflictingAccepted) {
      return res.status(409).json({
        success: false,
        error: { message: 'This book already has an accepted exchange in progress.', statusCode: 409 }
      });
    }

    // Prevent duplicate pending request from the same user for the same book
    const existingPending = await Exchange.findOne({
      requester: req.user._id,
      requestedBook: requestedBook._id,
      status: { $in: ['pending', 'accepted'] }
    });
    if (existingPending) {
      return res.status(409).json({
        success: false,
        error: {
          message: 'You already have an active exchange request for this book.',
          statusCode: 409
        }
      });
    }

    let validOfferedBook = null;
    if (offeredBookId) {
      if (!mongoose.Types.ObjectId.isValid(offeredBookId)) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid offeredBookId format.', statusCode: 400 }
        });
      }

      if (offeredBookId.toString() === requestedBookId.toString()) {
        return res.status(400).json({
          success: false,
          error: { message: 'You cannot offer the same book you are requesting.', statusCode: 400 }
        });
      }

      validOfferedBook = await Book.findById(offeredBookId);
      if (!validOfferedBook) {
        return res.status(404).json({
          success: false,
          error: { message: 'Offered book not found.', statusCode: 404 }
        });
      }

      if (validOfferedBook.seller.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          error: { message: 'You can only offer books that you own.', statusCode: 403 }
        });
      }

      if (validOfferedBook.status !== 'active') {
        return res.status(400).json({
          success: false,
          error: { message: 'Your offered book is no longer active.', statusCode: 400 }
        });
      }
    }

    const exchange = await Exchange.create({
      requester: req.user._id,
      receiver: requestedBook.seller,
      requestedBook: requestedBook._id,
      offeredBook: validOfferedBook ? validOfferedBook._id : null,
      message: message ? message.trim() : '',
      status: 'pending'
    });

    const populatedExchange = await Exchange.findById(exchange._id)
      .populate('requester', USER_SAFE_FIELDS)
      .populate('receiver', USER_SAFE_FIELDS)
      .populate('requestedBook')
      .populate('offeredBook');

    await createNotification({
      recipient: requestedBook.seller,
      type: 'exchange_received',
      title: 'New Book Exchange Request',
      message: `${req.user.name} proposed an exchange for "${requestedBook.title}"${
        validOfferedBook ? ` offering "${validOfferedBook.title}"` : ''
      }.`,
      link: `/exchange/${exchange._id}`,
      relatedModel: 'Exchange',
      relatedId: exchange._id,
      eventKey: `exchange-received:${exchange._id}`
    });

    res.status(201).json({
      success: true,
      message: 'Exchange request sent successfully.',
      data: populatedExchange,
      exchange: populatedExchange
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get exchanges for authenticated user (incoming and outgoing)
 * @route   GET /api/exchanges
 * @access  Private
 */
const getMyExchanges = async (req, res, next) => {
  try {
    const { type = 'all', status } = req.query;

    const query = {};
    if (type === 'incoming') {
      query.receiver = req.user._id;
    } else if (type === 'outgoing') {
      query.requester = req.user._id;
    } else {
      query.$or = [{ requester: req.user._id }, { receiver: req.user._id }];
    }

    if (status && status.trim() && status.toLowerCase() !== 'all') {
      query.status = status.trim().toLowerCase();
    }

    const exchanges = await Exchange.find(query)
      .populate('requester', USER_SAFE_FIELDS)
      .populate('receiver', USER_SAFE_FIELDS)
      .populate('requestedBook')
      .populate('offeredBook')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: exchanges.length,
      data: exchanges,
      exchanges
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single exchange request by ID (requester or receiver only)
 * @route   GET /api/exchanges/:id
 * @access  Private
 */
const getExchangeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid exchange ID format.', statusCode: 400 }
      });
    }

    const exchange = await Exchange.findById(id)
      .populate('requester', USER_SAFE_FIELDS)
      .populate('receiver', USER_SAFE_FIELDS)
      .populate('requestedBook')
      .populate('offeredBook')
      .lean();

    if (!exchange) {
      return res.status(404).json({
        success: false,
        error: { message: 'Exchange request not found.', statusCode: 404 }
      });
    }

    const userId = req.user._id.toString();
    const isParticipant =
      exchange.requester?._id?.toString() === userId ||
      exchange.receiver?._id?.toString() === userId;

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied. You do not participate in this exchange.', statusCode: 403 }
      });
    }

    res.status(200).json({
      success: true,
      data: exchange,
      exchange
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update exchange request status with conflict protection & transaction safety
 * @route   PATCH /api/exchanges/:id/status
 * @access  Private
 */
const updateExchangeStatus = async (req, res, next) => {
  let session = null;
  let useTransaction = false;

  try {
    const { id } = req.params;
    const { status: rawStatus } = req.body;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid exchange ID format.', statusCode: 400 }
      });
    }

    const status = typeof rawStatus === 'string' ? rawStatus.trim().toLowerCase() : '';
    const validStatuses = ['pending', 'accepted', 'rejected', 'completed', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}.`,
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

    const exchange = await Exchange.findById(id, null, queryOpts);
    if (!exchange) {
      if (useTransaction) await session.abortTransaction();
      return res.status(404).json({
        success: false,
        error: { message: 'Exchange request not found.', statusCode: 404 }
      });
    }

    const currentUserId = req.user._id.toString();
    const isReceiver = exchange.receiver.toString() === currentUserId;
    const isRequester = exchange.requester.toString() === currentUserId;

    if (!isReceiver && !isRequester) {
      if (useTransaction) await session.abortTransaction();
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied. You do not participate in this exchange.', statusCode: 403 }
      });
    }

    const allowedForCurrent = EXCHANGE_TRANSITIONS[exchange.status] || {};
    const requiredRole = allowedForCurrent[status];

    if (!requiredRole) {
      if (useTransaction) await session.abortTransaction();
      return res.status(400).json({
        success: false,
        error: {
          message: `Cannot change exchange status from "${exchange.status}" to "${status}".`,
          statusCode: 400
        }
      });
    }

    if (
      (requiredRole === 'receiver' && !isReceiver) ||
      (requiredRole === 'requester' && !isRequester)
    ) {
      if (useTransaction) await session.abortTransaction();
      return res.status(403).json({
        success: false,
        error: {
          message:
            requiredRole === 'receiver'
              ? 'Only the book owner can accept or reject this exchange request.'
              : 'Only the requester can cancel a pending exchange request.',
          statusCode: 403
        }
      });
    }

    let autoRejectedOthers = [];

    if (status === 'accepted') {
      // Check requested book availability & prevent conflicting accepted exchanges
      const requestedBook = await Book.findById(exchange.requestedBook, null, queryOpts);
      if (!requestedBook || requestedBook.status !== 'active') {
        if (useTransaction) await session.abortTransaction();
        return res.status(409).json({
          success: false,
          error: { message: 'Requested book is no longer active.', statusCode: 409 }
        });
      }

      const conflictingQuery = {
        _id: { $ne: exchange._id },
        status: 'accepted',
        $or: [{ requestedBook: exchange.requestedBook }]
      };
      if (exchange.offeredBook) {
        conflictingQuery.$or.push({ offeredBook: exchange.offeredBook });
        conflictingQuery.$or.push({ requestedBook: exchange.offeredBook });
      }

      const existingAccepted = await Exchange.findOne(conflictingQuery, null, queryOpts);
      if (existingAccepted) {
        if (useTransaction) await session.abortTransaction();
        return res.status(409).json({
          success: false,
          error: {
            message: 'Another exchange involving one of these books is already accepted.',
            statusCode: 409
          }
        });
      }

      exchange.respondedAt = new Date();

      // Auto-reject other competing pending requests for the same requested book
      const competingPending = await Exchange.find(
        {
          _id: { $ne: exchange._id },
          requestedBook: exchange.requestedBook,
          status: 'pending'
        },
        null,
        queryOpts
      );

      if (competingPending.length > 0) {
        await Exchange.updateMany(
          {
            _id: { $in: competingPending.map((c) => c._id) }
          },
          { $set: { status: 'rejected', respondedAt: new Date() } },
          queryOpts
        );
        autoRejectedOthers = competingPending;
      }
    } else if (status === 'rejected') {
      exchange.respondedAt = new Date();
    } else if (status === 'cancelled') {
      exchange.cancelledAt = new Date();
    } else if (status === 'completed') {
      exchange.completedAt = new Date();
      await Book.findByIdAndUpdate(exchange.requestedBook, { status: 'sold' }, queryOpts);
      if (exchange.offeredBook) {
        await Book.findByIdAndUpdate(exchange.offeredBook, { status: 'sold' }, queryOpts);
      }
    }

    exchange.status = status;
    await exchange.save(queryOpts);

    if (useTransaction) {
      await session.commitTransaction();
    }

    const populatedExchange = await Exchange.findById(exchange._id)
      .populate('requester', USER_SAFE_FIELDS)
      .populate('receiver', USER_SAFE_FIELDS)
      .populate('requestedBook')
      .populate('offeredBook');

    const bookTitle = populatedExchange?.requestedBook?.title || 'requested book';

    // Dispatch event notifications
    if (status === 'accepted' || status === 'rejected') {
      await createNotification({
        recipient: exchange.requester,
        type: status === 'accepted' ? 'exchange_accepted' : 'exchange_rejected',
        title:
          status === 'accepted'
            ? 'Exchange Request Accepted!'
            : 'Exchange Request Rejected',
        message:
          status === 'accepted'
            ? `${req.user.name} accepted your exchange proposal for "${bookTitle}". Coordinate a campus meetup!`
            : `${req.user.name} declined your exchange proposal for "${bookTitle}".`,
        link: `/exchange/${exchange._id}`,
        relatedModel: 'Exchange',
        relatedId: exchange._id,
        eventKey: `exchange-${status}:${exchange._id}`
      });

      await Promise.all(
        autoRejectedOthers.map((comp) =>
          createNotification({
            recipient: comp.requester,
            type: 'exchange_rejected',
            title: 'Exchange Book Claimed',
            message: `Another exchange request for "${bookTitle}" was accepted by the owner.`,
            link: `/exchange/${comp._id}`,
            relatedModel: 'Exchange',
            relatedId: comp._id,
            eventKey: `exchange-rejected:${comp._id}`
          })
        )
      );
    } else if (status === 'cancelled') {
      const targetUser = isRequester ? exchange.receiver : exchange.requester;
      await createNotification({
        recipient: targetUser,
        type: 'exchange_cancelled',
        title: 'Exchange Request Cancelled',
        message: `${req.user.name} cancelled the exchange for "${bookTitle}".`,
        link: `/exchange/${exchange._id}`,
        relatedModel: 'Exchange',
        relatedId: exchange._id,
        eventKey: `exchange-cancelled:${exchange._id}`
      });
    } else if (status === 'completed') {
      const targetUser = isRequester ? exchange.receiver : exchange.requester;
      await createNotification({
        recipient: targetUser,
        type: 'exchange_completed',
        title: 'Book Exchange Completed',
        message: `Your swap for "${bookTitle}" has been marked completed!`,
        link: `/exchange/${exchange._id}`,
        relatedModel: 'Exchange',
        relatedId: exchange._id,
        eventKey: `exchange-completed:${exchange._id}`
      });
    }

    res.status(200).json({
      success: true,
      message: `Exchange request marked as ${status}.`,
      data: populatedExchange,
      exchange: populatedExchange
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

module.exports = {
  createExchange,
  getMyExchanges,
  getExchangeById,
  updateExchangeStatus
};
