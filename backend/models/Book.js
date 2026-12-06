const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required.'],
      trim: true
    },
    author: {
      type: String,
      required: [true, 'Author name is required.'],
      trim: true
    },
    ISBN: {
      type: String,
      trim: true,
      default: ''
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    category: {
      type: String,
      required: [true, 'Book category is required.'],
      trim: true,
      index: true
    },
    condition: {
      type: String,
      required: [true, 'Book condition is required.'],
      enum: {
        values: ['New', 'Like New', 'Good', 'Acceptable', 'Used'],
        message: '{VALUE} is not a valid condition.'
      },
      default: 'Good'
    },
    price: {
      type: Number,
      required: [true, 'Price is required.'],
      min: [0, 'Price must be greater than or equal to 0.']
    },
    originalPrice: {
      type: Number,
      min: [0, 'Original price must be greater than or equal to 0.'],
      default: null
    },
    image: {
      type: String,
      trim: true,
      default: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&q=80&w=700'
    },
    images: {
      type: [String],
      default: []
    },
    availableForExchange: {
      type: Boolean,
      default: false,
      index: true
    },
    exchangeWishlist: {
      type: String,
      trim: true,
      default: ''
    },
    edition: {
      type: String,
      trim: true,
      default: ''
    },
    meetupLocation: {
      type: String,
      trim: true,
      default: ''
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Seller reference is required.'],
      index: true
    },
    status: {
      type: String,
      enum: {
        values: ['active', 'sold'],
        message: '{VALUE} is not a valid status.'
      },
      default: 'active',
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index for querying active books by category or seller
bookSchema.index({ seller: 1, status: 1 });
bookSchema.index({ category: 1, status: 1 });
bookSchema.index({ title: 'text', author: 'text', description: 'text' });

const Book = mongoose.models.Book || mongoose.model('Book', bookSchema);

module.exports = Book;
