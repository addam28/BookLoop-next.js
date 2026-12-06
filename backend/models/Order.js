const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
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
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Book reference is required.'],
      index: true
    },
    amount: {
      type: Number,
      required: [true, 'Order amount is required.'],
      min: [0, 'Order amount must be greater than or equal to 0.']
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'confirmed', 'ready_for_pickup', 'completed', 'cancelled', 'rejected'],
        message: '{VALUE} is not a valid order status.'
      },
      default: 'pending',
      index: true
    },
    timeline: {
      type: [
        {
          status: { type: String, required: true },
          label: { type: String, required: true },
          note: { type: String, default: '' },
          updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
          timestamp: { type: Date, default: Date.now }
        }
      ],
      default: []
    },
    meetupLocation: {
      type: String,
      trim: true,
      default: ''
    },
    pickupDetails: {
      location: { type: String, trim: true, default: '' },
      instructions: { type: String, trim: true, default: '' },
      pickupDate: { type: String, trim: true, default: '' },
      pickupTime: { type: String, trim: true, default: '' },
      additionalMessage: { type: String, trim: true, default: '' },
      updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      updatedAt: { type: Date, default: null }
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Indexes for fast retrieval of buyer/seller order histories
orderSchema.index({ buyer: 1, createdAt: -1 });
orderSchema.index({ seller: 1, createdAt: -1 });

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

module.exports = Order;
