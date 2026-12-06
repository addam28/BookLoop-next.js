const mongoose = require('mongoose');

const pickupSnapshotSchema = new mongoose.Schema(
  {
    location: { type: String, trim: true, default: '' },
    instructions: { type: String, trim: true, default: '' },
    pickupDate: { type: String, trim: true, default: '' },
    pickupTime: { type: String, trim: true, default: '' },
    additionalMessage: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const orderMessageSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: [true, 'Order reference is required.'],
      index: true
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Sender reference is required.'],
      index: true
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Receiver reference is required.'],
      index: true
    },
    message: {
      type: String,
      required: [true, 'Message text cannot be empty.'],
      trim: true,
      maxlength: [2000, 'Message cannot exceed 2000 characters.']
    },
    messageType: {
      type: String,
      enum: ['text', 'pickup_details', 'system'],
      default: 'text',
      index: true
    },
    pickupDetails: {
      type: pickupSnapshotSchema,
      default: null
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true
    },
    readAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

orderMessageSchema.index({ orderId: 1, createdAt: 1 });
orderMessageSchema.index({ receiverId: 1, isRead: 1, orderId: 1 });

const OrderMessage =
  mongoose.models.OrderMessage || mongoose.model('OrderMessage', orderMessageSchema);

module.exports = OrderMessage;
