const Wishlist = require('../models/Wishlist');
const Book = require('../models/Book');
const mongoose = require('mongoose');

// Safe seller projection
const SELLER_SAFE_FIELDS = 'name email department semester university avatar';

/**
 * @desc    Get current authenticated user's wishlist
 * @route   GET /api/wishlist
 * @access  Private
 */
const getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
      path: 'books',
      populate: { path: 'seller', select: SELLER_SAFE_FIELDS }
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, books: [] });
    }

    res.status(200).json({
      success: true,
      data: wishlist,
      wishlist // Alias for frontend compatibility
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a book to wishlist (prevents duplicates)
 * @route   POST /api/wishlist/:bookId
 * @access  Private
 */
const addToWishlist = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Valid bookId is required.', statusCode: 400 }
      });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        error: { message: 'Book not found.', statusCode: 404 }
      });
    }

    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user._id, books: [] });
    }

    // Check duplicate
    const alreadySaved = wishlist.books.some(
      (b) => b.toString() === bookId.toString()
    );

    if (!alreadySaved) {
      wishlist.books.push(bookId);
      await wishlist.save();
    }

    const populatedWishlist = await Wishlist.findById(wishlist._id).populate({
      path: 'books',
      populate: { path: 'seller', select: SELLER_SAFE_FIELDS }
    });

    res.status(200).json({
      success: true,
      message: alreadySaved ? 'Book is already in your wishlist.' : 'Book added to wishlist.',
      data: populatedWishlist,
      wishlist: populatedWishlist // Alias for frontend compatibility
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove a book from wishlist
 * @route   DELETE /api/wishlist/:bookId
 * @access  Private
 */
const removeFromWishlist = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Valid bookId is required.', statusCode: 400 }
      });
    }

    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        error: { message: 'Wishlist not found.', statusCode: 404 }
      });
    }

    wishlist.books = wishlist.books.filter(
      (b) => b.toString() !== bookId.toString()
    );

    await wishlist.save();

    const populatedWishlist = await Wishlist.findById(wishlist._id).populate({
      path: 'books',
      populate: { path: 'seller', select: SELLER_SAFE_FIELDS }
    });

    res.status(200).json({
      success: true,
      message: 'Book removed from wishlist.',
      data: populatedWishlist,
      wishlist: populatedWishlist // Alias for frontend compatibility
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist
};
