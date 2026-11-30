const Exchange = require('../models/Exchange');
const Book = require('../models/Book');
const mongoose = require('mongoose');

const USER_SAFE_FIELDS = 'name email department semester university avatar';

/**
 * @desc    Create an exchange request for a book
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
        error: { message: 'Target book is not available for exchange.', statusCode: 400 }
      });
    }

    // Prevent exchanging with self
    if (requestedBook.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        error: { message: 'You cannot request an exchange on your own book listing.', statusCode: 400 }
      });
    }

    // If an offeredBookId is provided, verify it belongs to requester
    let validOfferedBook = null;
    if (offeredBookId) {
      if (!mongoose.Types.ObjectId.isValid(offeredBookId)) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid offeredBookId format.', statusCode: 400 }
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
          error: { message: 'You can only offer books that you have listed.', statusCode: 403 }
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

    res.status(201).json({
      success: true,
      message: 'Exchange request sent successfully.',
      data: populatedExchange
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get exchanges for authenticated user (both incoming and outgoing)
 * @route   GET /api/exchanges
 * @access  Private
 */
const getMyExchanges = async (req, res, next) => {
  try {
    const { type = 'all', status } = req.query; // type: 'all' | 'incoming' | 'outgoing'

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
      data: exchanges
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update exchange request status (only intended receiver can accept/reject)
 * @route   PATCH /api/exchanges/:id/status
 * @access  Private
 */
const updateExchangeStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid exchange ID format.', statusCode: 400 }
      });
    }

    const validStatuses = ['pending', 'accepted', 'rejected', 'completed'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}.`,
          statusCode: 400
        }
      });
    }

    const exchange = await Exchange.findById(id);
    if (!exchange) {
      return res.status(404).json({
        success: false,
        error: { message: 'Exchange request not found.', statusCode: 404 }
      });
    }

    // Security check: Only the intended receiver (or either party if completing) can modify status
    const currentUserId = req.user._id.toString();
    const isReceiver = exchange.receiver.toString() === currentUserId;
    const isRequester = exchange.requester.toString() === currentUserId;

    if (status === 'accepted' || status === 'rejected') {
      if (!isReceiver) {
        return res.status(403).json({
          success: false,
          error: {
            message: 'Only the intended book receiver can accept or reject an exchange proposal.',
            statusCode: 403
          }
        });
      }
    } else if (status === 'completed') {
      if (!isReceiver && !isRequester) {
        return res.status(403).json({
          success: false,
          error: { message: 'Only participants can mark an exchange as completed.', statusCode: 403 }
        });
      }
    }

    exchange.status = status;
    await exchange.save();

    const populatedExchange = await Exchange.findById(exchange._id)
      .populate('requester', USER_SAFE_FIELDS)
      .populate('receiver', USER_SAFE_FIELDS)
      .populate('requestedBook')
      .populate('offeredBook');

    res.status(200).json({
      success: true,
      message: `Exchange request marked as ${status}.`,
      data: populatedExchange
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createExchange,
  getMyExchanges,
  updateExchangeStatus
};
