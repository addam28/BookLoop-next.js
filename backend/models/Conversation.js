const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    text: {
      type: String,
      required: [true, 'Message text cannot be empty.'],
      trim: true,
      maxlength: [2000, 'Message cannot exceed 2000 characters.']
    },
    isRead: {
      type: Boolean,
      default: false
    },
    readAt: {
      type: Date,
      default: null
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: true }
);

const conversationSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Book reference is required.'],
      index: true
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
      index: true
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Buyer reference is required.'],
      index: true
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Seller reference is required.'],
      index: true
    },
    meetupPlace: {
      type: String,
      trim: true,
      maxlength: [200, 'Meetup location cannot exceed 200 characters.'],
      default: ''
    },
    meetupTime: {
      type: String,
      trim: true,
      maxlength: [120, 'Meetup time cannot exceed 120 characters.'],
      default: ''
    },
    messages: {
      type: [messageSchema],
      default: []
    },
    buyerLastReadAt: {
      type: Date,
      default: Date.now
    },
    sellerLastReadAt: {
      type: Date,
      default: () => new Date(0)
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Guarantee one private 1-on-1 thread per (book, buyer, seller)
conversationSchema.index({ book: 1, buyer: 1, seller: 1 }, { unique: true });

const Conversation =
  mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);

module.exports = Conversation;
