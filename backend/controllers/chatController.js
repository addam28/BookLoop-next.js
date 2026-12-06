const mongoose = require('mongoose');
const Conversation = require('../models/Conversation');
const Book = require('../models/Book');
const Order = require('../models/Order');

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
    .populate('order', 'status amount meetupLocation')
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
    if (!senderId || senderId === uid) return false;
    if (msg.isRead === true) return false;
    const createdMs = new Date(msg.createdAt || 0).getTime();
    return createdMs > lastReadAt || msg.isRead === false;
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
 * @desc    Get all real private conversations with >= 1 message belonging to logged-in user
 * @route   GET /api/chats
 * @access  Private
 */
const getMyConversations = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const rawConversations = await populateConversation(
      Conversation.find({
        $and: [
          { $or: [{ buyer: userId }, { seller: userId }] },
          { 'messages.0': { $exists: true } }
        ]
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
 * @desc    Get real unread count across all active conversations for logged-in user
 * @route   GET /api/chats/unread-count
 * @access  Private
 */
const getUnreadSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const conversations = await populateConversation(
      Conversation.find({
        $and: [
          { $or: [{ buyer: userId }, { seller: userId }] },
          { 'messages.0': { $exists: true } }
        ]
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
 * @desc    Start or retrieve a real private 1-on-1 chat between authenticated buyer and book seller.
 *          Does NOT persist an empty conversation in MongoDB until an initial message is actually sent.
 * @route   POST /api/chats/start
 * @access  Private
 */
const startOrGetConversation = async (req, res, next) => {
  try {
    const { bookId, orderId, initialMessage, meetupPlace, meetupTime } = req.body;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Valid bookId is required to start a chat.', statusCode: 400 }
      });
    }

    const book = await Book.findById(bookId).populate('seller', PARTICIPANT_FIELDS);
    if (!book) {
      return res.status(404).json({
        success: false,
        error: { message: 'Book listing not found.', statusCode: 404 }
      });
    }

    const buyerId = req.user._id;
    const sellerId = book.seller?._id || book.seller;

    if (!sellerId) {
      return res.status(404).json({
        success: false,
        error: { message: 'Book seller account could not be resolved.', statusCode: 404 }
      });
    }

    if (sellerId.toString() === buyerId.toString()) {
      return res.status(400).json({
        success: false,
        error: { message: 'You cannot start a buyer chat on your own book listing.', statusCode: 400 }
      });
    }

    let verifiedOrderId = null;
    if (orderId) {
      if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid orderId.', statusCode: 400 }
        });
      }
      const orderDoc = await Order.findById(orderId);
      if (
        !orderDoc ||
        (orderDoc.buyer.toString() !== buyerId.toString() &&
          orderDoc.seller.toString() !== buyerId.toString())
      ) {
        return res.status(403).json({
          success: false,
          error: { message: 'Access denied for specified order.', statusCode: 403 }
        });
      }
      verifiedOrderId = orderDoc._id;
    }

    const cleanInitial = typeof initialMessage === 'string' ? initialMessage.trim() : '';
    if (cleanInitial.length > 2000) {
      return res.status(400).json({
        success: false,
        error: { message: 'Message cannot exceed 2000 characters.', statusCode: 400 }
      });
    }

    let conversation = await Conversation.findOne({
      book: bookId,
      buyer: buyerId,
      seller: sellerId
    });

    // Never create an empty conversation record if no message has been sent yet
    if (!conversation && !cleanInitial) {
      return res.status(200).json({
        success: true,
        exists: false,
        conversation: null,
        draftTarget: {
          book: {
            _id: book._id,
            title: book.title,
            author: book.author,
            price: book.price,
            image: book.image,
            condition: book.condition
          },
          seller: book.seller
        }
      });
    }

    const now = new Date();
    if (!conversation) {
      conversation = new Conversation({
        book: bookId,
        order: verifiedOrderId,
        buyer: buyerId,
        seller: sellerId,
        meetupPlace: typeof meetupPlace === 'string' ? meetupPlace.trim() : '',
        meetupTime: typeof meetupTime === 'string' ? meetupTime.trim() : '',
        buyerLastReadAt: now,
        sellerLastReadAt: new Date(0),
        messages: [
          {
            sender: buyerId,
            receiver: sellerId,
            text: cleanInitial,
            isRead: false,
            createdAt: now
          }
        ],
        lastMessageAt: now
      });
    } else {
      conversation.buyerLastReadAt = now;
      if (verifiedOrderId && !conversation.order) {
        conversation.order = verifiedOrderId;
      }
      if (typeof meetupPlace === 'string' && meetupPlace.trim()) {
        conversation.meetupPlace = meetupPlace.trim();
      }
      if (typeof meetupTime === 'string' && meetupTime.trim()) {
        conversation.meetupTime = meetupTime.trim();
      }
      if (cleanInitial) {
        conversation.messages.push({
          sender: buyerId,
          receiver: sellerId,
          text: cleanInitial,
          isRead: false,
          createdAt: now
        });
        conversation.lastMessageAt = now;
      }
    }

    await conversation.save();

    const populated = await populateConversation(
      Conversation.findById(conversation._id)
    ).lean();

    const { unreadCount } = computeUnreadForUser(populated, buyerId);
    res.status(cleanInitial ? 201 : 200).json({
      success: true,
      exists: true,
      conversation: { ...populated, unreadCount }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch a single private conversation (strictly buyer or seller only)
 * @route   GET /api/chats/:id
 * @access  Private
 */
const getConversationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { after } = req.query;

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

    const { unreadCount } = computeUnreadForUser(conversation, req.user._id);
    let filteredMessages = conversation.messages || [];
    if (typeof after === 'string' && after.trim()) {
      const afterMs = new Date(after.trim()).getTime();
      if (!Number.isNaN(afterMs)) {
        filteredMessages = filteredMessages.filter(
          (m) => new Date(m.createdAt || 0).getTime() > afterMs
        );
      }
    }

    res.status(200).json({
      success: true,
      conversation: {
        ...conversation,
        messages: filteredMessages,
        unreadCount
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Send a real message inside a private conversation
 * @route   POST /api/chats/:id/messages
 * @access  Private (Only buyer or seller of that conversation)
 */
const sendMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const rawText = req.body?.text ?? req.body?.message;
    const { meetupPlace, meetupTime } = req.body;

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
          message: 'Access denied. You cannot access or message inside another student’s private chat.',
          statusCode: 403
        }
      });
    }

    const cleanText = typeof rawText === 'string' ? rawText.trim() : '';
    const hasMeetupPlace = typeof meetupPlace === 'string' && meetupPlace.trim().length > 0;
    const hasMeetupTime = typeof meetupTime === 'string' && meetupTime.trim().length > 0;

    if (!cleanText && !hasMeetupPlace && !hasMeetupTime) {
      return res.status(400).json({
        success: false,
        error: { message: 'Message cannot be empty.', statusCode: 400 }
      });
    }
    if (cleanText.length > 2000) {
      return res.status(400).json({
        success: false,
        error: { message: 'Message cannot exceed 2000 characters.', statusCode: 400 }
      });
    }

    const buyerId = (conversation.buyer?._id || conversation.buyer || '').toString();
    const sellerId = (conversation.seller?._id || conversation.seller || '').toString();
    const isSenderBuyer = buyerId === req.user._id.toString();
    const receiverId = isSenderBuyer ? sellerId : buyerId;

    if (typeof meetupPlace === 'string') {
      conversation.meetupPlace = meetupPlace.trim();
    }
    if (typeof meetupTime === 'string') {
      conversation.meetupTime = meetupTime.trim();
    }

    const now = new Date();
    if (cleanText) {
      conversation.messages.push({
        sender: req.user._id,
        receiver: receiverId,
        text: cleanText,
        isRead: false,
        createdAt: now
      });
    }
    conversation.lastMessageAt = now;

    if (isSenderBuyer) {
      conversation.buyerLastReadAt = now;
    } else {
      conversation.sellerLastReadAt = now;
    }

    await conversation.save();

    const populated = await populateConversation(
      Conversation.findById(conversation._id)
    ).lean();

    const { unreadCount } = computeUnreadForUser(populated, req.user._id);
    res.status(201).json({
      success: true,
      conversation: { ...populated, unreadCount }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark received messages inside a private conversation as read (receiver only)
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

    const uid = req.user._id.toString();
    const isBuyer =
      (conversation.buyer?._id || conversation.buyer || '').toString() === uid;
    const now = new Date();

    let modified = false;
    for (const msg of conversation.messages) {
      const msgSender = (msg.sender?._id || msg.sender || '').toString();
      if (msgSender && msgSender !== uid && !msg.isRead) {
        msg.isRead = true;
        msg.readAt = now;
        modified = true;
      }
    }

    if (isBuyer) {
      conversation.buyerLastReadAt = now;
    } else {
      conversation.sellerLastReadAt = now;
    }

    if (modified || conversation.isModified()) {
      await conversation.save();
    }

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
