const mongoose = require('mongoose');

const exchangeSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requester reference is required.'],
      index: true
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Receiver reference is required.'],
      index: true
    },
    requestedBook: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Requested book reference is required.'],
      index: true
    },
    offeredBook: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      default: null,
      index: true
    },
    message: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
        message: '{VALUE} is not a valid exchange status.'
      },
      default: 'pending',
      index: true
    },
    respondedAt: {
      type: Date,
      default: null
    },
    completedAt: {
      type: Date,
      default: null
    },
    cancelledAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Indexes for looking up exchanges for a specific user or book
exchangeSchema.index({ requester: 1, status: 1 });
exchangeSchema.index({ receiver: 1, status: 1 });
exchangeSchema.index({ requestedBook: 1, status: 1 });

const Exchange = mongoose.models.Exchange || mongoose.model('Exchange', exchangeSchema);

module.exports = Exchange;
