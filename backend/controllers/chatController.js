const mongoose = require('mongoose');
const Conversation = require('../models/Conversation');
const Book = require('../models/Book');

const PARTICIPANT_FIELDS = 'name department semester university avatar';
const BOOK_FIELDS = 'title author price image condition category status seller';

const isParticipant = (conversation, userId) => {
  const uid = userId.toString();
  const buyerId = (conversation.buyer?._id || conversation.buyer || '').toString();
  const sellerId = (conversation.seller?._id || conversation.seller || '').toString();
  return uid === buyerId || uid === sellerId;
};

const populateConversation = (query) => {
  return query
    .populate('book', BOOK_FIELDS)
    .populate('buyer', PARTICIPANT_FIELDS)
    .populate('seller', PARTICIPANT_FIELDS);
};

/**
 * @desc    Get all private conversations belonging strictly to the logged-in user (buyer or seller)
 * @route   GET /api/chats
 * @access  Private
 */
const getMyConversations = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const conversations = await populateConversation(
      Conversation.find({
        $or: [{ buyer: userId }, { seller: userId }]
      }).sort({ lastMessageAt: -1 })
    ).lean();

    res.status(200).json({
      success: true,
      conversations
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Start or retrieve a private 1-on-1 chat between authenticated buyer and the book's seller
 * @route   POST /api/chats/start
 * @access  Private
 */
const startOrGetConversation = async (req, res, next) => {
  try {
    const { bookId, initialMessage, meetupPlace, meetupTime } = req.body;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Valid bookId is required to start a chat.', statusCode: 400 }
      });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        error: { message: 'Book listing not found.', statusCode: 404 }
      });
    }

    const buyerId = req.user._id;
    const sellerId = book.seller;

    if (sellerId.toString() === buyerId.toString()) {
      return res.status(400).json({
        success: false,
        error: { message: 'You cannot start a buyer chat on your own book listing.', statusCode: 400 }
      });
    }

    let conversation = await Conversation.findOne({
      book: bookId,
      buyer: buyerId,
      seller: sellerId
    });

    if (!conversation) {
      conversation = new Conversation({
        book: bookId,
        buyer: buyerId,
        seller: sellerId,
        meetupPlace: typeof meetupPlace === 'string' ? meetupPlace.trim() : '',
        meetupTime: typeof meetupTime === 'string' ? meetupTime.trim() : '',
        messages: [],
        lastMessageAt: new Date()
      });
    } else {
      if (typeof meetupPlace === 'string' && meetupPlace.trim()) {
        conversation.meetupPlace = meetupPlace.trim();
      }
      if (typeof meetupTime === 'string' && meetupTime.trim()) {
        conversation.meetupTime = meetupTime.trim();
      }
    }

    if (typeof initialMessage === 'string' && initialMessage.trim()) {
      conversation.messages.push({
        sender: buyerId,
        text: initialMessage.trim()
      });
      conversation.lastMessageAt = new Date();
    }

    await conversation.save();

    const populated = await populateConversation(
      Conversation.findById(conversation._id)
    ).lean();

    res.status(200).json({
      success: true,
      conversation: populated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch a single private conversation (only buyer or seller allowed)
 * @route   GET /api/chats/:id
 * @access  Private
 */
const getConversationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid conversation ID.', statusCode: 400 }
      });
    }

    const conversation = await populateConversation(Conversation.findById(id)).lean();
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: { message: 'Conversation not found.', statusCode: 404 }
      });
    }

    if (!isParticipant(conversation, req.user._id)) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Access denied. This private chat does not belong to your account.',
          statusCode: 403
        }
      });
    }

    res.status(200).json({
      success: true,
      conversation
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Send a message or update meetup place/time inside a private conversation
 * @route   POST /api/chats/:id/messages
 * @access  Private (Only buyer or seller of that conversation)
 */
const sendMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { text, meetupPlace, meetupTime } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid conversation ID.', statusCode: 400 }
      });
    }

    const conversation = await Conversation.findById(id);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: { message: 'Conversation not found.', statusCode: 404 }
      });
    }

    // Strict privacy check: reject anyone who is neither buyer nor seller
    if (!isParticipant(conversation, req.user._id)) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Access denied. You cannot access or message inside another student’s private chat.',
          statusCode: 403
        }
      });
    }

    const cleanText = typeof text === 'string' ? text.trim() : '';
    const hasMeetupPlace = typeof meetupPlace === 'string';
    const hasMeetupTime = typeof meetupTime === 'string';

    if (!cleanText && !hasMeetupPlace && !hasMeetupTime) {
      return res.status(400).json({
        success: false,
        error: { message: 'Please enter a message or meetup details.', statusCode: 400 }
      });
    }

    if (hasMeetupPlace) {
      conversation.meetupPlace = meetupPlace.trim();
    }
    if (hasMeetupTime) {
      conversation.meetupTime = meetupTime.trim();
    }
    if (cleanText) {
      conversation.messages.push({
        sender: req.user._id,
        text: cleanText
      });
    }
    conversation.lastMessageAt = new Date();

    await conversation.save();

    const populated = await populateConversation(
      Conversation.findById(conversation._id)
    ).lean();

    res.status(201).json({
      success: true,
      conversation: populated
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyConversations,
  startOrGetConversation,
  getConversationById,
  sendMessage
};
