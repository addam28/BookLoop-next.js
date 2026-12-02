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

const computeUnreadForUser = (conv, userId) => {
  const uid = userId.toString();
  const buyerId = (conv.buyer?._id || conv.buyer || '').toString();
  const isBuyer = uid === buyerId;
  const lastReadAt = isBuyer
    ? new Date(conv.buyerLastReadAt || 0).getTime()
    : new Date(conv.sellerLastReadAt || 0).getTime();

  const unreadMessages = (conv.messages || []).filter((msg) => {
    const senderId = (msg.sender?._id || msg.sender || '').toString();
    const createdMs = new Date(msg.createdAt || 0).getTime();
    return senderId !== uid && createdMs > lastReadAt;
  });

  return {
    unreadCount: unreadMessages.length,
    latestUnreadMessage: unreadMessages.length > 0 ? unreadMessages[unreadMessages.length - 1] : null
  };
};

const attachUnreadMeta = (conversations, userId) => {
  return conversations.map((conv) => {
    const { unreadCount } = computeUnreadForUser(conv, userId);
    return { ...conv, unreadCount };
  });
};

/**
 * @desc    Get all private conversations belonging strictly to the logged-in user (buyer or seller)
 * @route   GET /api/chats
 * @access  Private
 */
const getMyConversations = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const rawConversations = await populateConversation(
      Conversation.find({
        $or: [{ buyer: userId }, { seller: userId }]
      }).sort({ lastMessageAt: -1 })
    ).lean();

    const conversations = attachUnreadMeta(rawConversations, userId);
    const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);

    res.status(200).json({
      success: true,
      totalUnread,
      conversations
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get total unread count and latest incoming message notification for the logged-in user
 * @route   GET /api/chats/unread-count
 * @access  Private
 */
const getUnreadSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const conversations = await populateConversation(
      Conversation.find({
        $or: [{ buyer: userId }, { seller: userId }]
      }).sort({ lastMessageAt: -1 })
    ).lean();

    let totalUnread = 0;
    let latestUnread = null;

    for (const conv of conversations) {
      const { unreadCount, latestUnreadMessage } = computeUnreadForUser(conv, userId);
      totalUnread += unreadCount;

      if (latestUnreadMessage && !latestUnread) {
        const buyerId = (conv.buyer?._id || conv.buyer || '').toString();
        const isBuyer = userId.toString() === buyerId;
        const senderUser = isBuyer ? conv.seller : conv.buyer;
        latestUnread = {
          chatId: conv._id,
          messageId: latestUnreadMessage._id,
          senderName: senderUser?.name || (isBuyer ? 'Seller' : 'Buyer'),
          bookTitle: conv.book?.title || 'Book listing',
          text: latestUnreadMessage.text,
          createdAt: latestUnreadMessage.createdAt
        };
      }
    }

    res.status(200).json({
      success: true,
      totalUnread,
      latestUnread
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
        buyerLastReadAt: new Date(),
        sellerLastReadAt: new Date(0),
        messages: [],
        lastMessageAt: new Date()
      });
    } else {
      conversation.buyerLastReadAt = new Date();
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
    const now = new Date();
    conversation.lastMessageAt = now;

    // Sender has seen up to now; recipient's lastReadAt stays older so they get notified
    const isSenderBuyer =
      (conversation.buyer?._id || conversation.buyer || '').toString() ===
      req.user._id.toString();
    if (isSenderBuyer) {
      conversation.buyerLastReadAt = now;
    } else {
      conversation.sellerLastReadAt = now;
    }

    await conversation.save();

    const populated = await populateConversation(
      Conversation.findById(conversation._id)
    ).lean();

    res.status(201).json({
      success: true,
      conversation: { ...populated, unreadCount: 0 }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark a private conversation as read by the current participant
 * @route   PATCH /api/chats/:id/read
 * @access  Private (Only buyer or seller of that conversation)
 */
const markConversationAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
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

    if (!isParticipant(conversation, req.user._id)) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Access denied. This private chat does not belong to your account.',
          statusCode: 403
        }
      });
    }

    const isBuyer =
      (conversation.buyer?._id || conversation.buyer || '').toString() ===
      req.user._id.toString();
    if (isBuyer) {
      conversation.buyerLastReadAt = new Date();
    } else {
      conversation.sellerLastReadAt = new Date();
    }

    await conversation.save();

    res.status(200).json({
      success: true,
      unreadCount: 0
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyConversations,
  getUnreadSummary,
  startOrGetConversation,
  getConversationById,
  sendMessage,
  markConversationAsRead
};
