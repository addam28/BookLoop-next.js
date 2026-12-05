const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Book reference is required.'],
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewer user reference is required.'],
      index: true
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: [true, 'Verified completed order reference is required.']
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required.'],
      min: [1, 'Rating must be between 1 and 5.'],
      max: [5, 'Rating must be between 1 and 5.'],
      validate: {
        validator: (value) => Number.isInteger(value) && value >= 1 && value <= 5,
        message: 'Rating must be a whole number between 1 and 5.'
      }
    },
    comment: {
      type: String,
      required: [true, 'Written review comment is required.'],
      trim: true,
      minlength: [3, 'Review comment must be at least 3 characters long.'],
      maxlength: [1500, 'Review comment cannot exceed 1500 characters.']
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate reviews by the same user for the same book
reviewSchema.index({ book: 1, user: 1 }, { unique: true });

const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);

module.exports = Review;
