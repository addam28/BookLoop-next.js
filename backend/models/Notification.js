const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Notification recipient is required.'],
      index: true
    },
    type: {
      type: String,
      enum: [
        'order_received',
        'order_confirmed',
        'order_status_changed',
        'order_pickup_ready',
        'order_message',
        'exchange_received',
        'exchange_accepted',
        'exchange_rejected',
        'exchange_cancelled',
        'exchange_completed',
        'wishlist_price_updated'
      ],
      required: [true, 'Notification type is required.']
    },
    title: {
      type: String,
      required: [true, 'Notification title is required.'],
      trim: true
    },
    message: {
      type: String,
      required: [true, 'Notification message is required.'],
      trim: true
    },
    link: {
      type: String,
      trim: true,
      default: ''
    },
    relatedModel: {
      type: String,
      enum: ['Order', 'Exchange', 'Book', ''],
      default: ''
    },
    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    eventKey: {
      type: String,
      trim: true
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

notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1 });
notificationSchema.index(
  { recipient: 1, eventKey: 1 },
  {
    unique: true,
    partialFilterExpression: { eventKey: { $type: 'string' } }
  }
);

const Notification =
  mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

module.exports = Notification;
