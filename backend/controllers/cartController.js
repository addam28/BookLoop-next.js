const Cart = require('../models/Cart');
const Book = require('../models/Book');
const mongoose = require('mongoose');

// Safe seller projection
const SELLER_SAFE_FIELDS = 'name email department semester university avatar';

/**
 * @desc    Get current authenticated user's cart
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.book',
      populate: { path: 'seller', select: SELLER_SAFE_FIELDS }
    });

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    res.status(200).json({
      success: true,
      data: cart,
      cart // Alias for frontend compatibility
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add item or update quantity in cart
 * @route   POST /api/cart/items
 * @access  Private
 */
const addToCart = async (req, res, next) => {
  try {
    const { bookId, quantity = 1 } = req.body;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Valid bookId is required.', statusCode: 400 }
      });
    }

    const qty = Math.max(1, parseInt(quantity, 10) || 1);

    // Verify book exists and is active
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        error: { message: 'Book not found.', statusCode: 404 }
      });
    }

    if (book.status !== 'active') {
      return res.status(400).json({
        success: false,
        error: { message: 'This book is no longer active for purchase.', statusCode: 400 }
      });
    }

    // Prevent adding own book to cart
    if (book.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        error: { message: 'You cannot add your own listed book to your cart.', statusCode: 400 }
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingItemIndex = cart.items.findIndex(
      (item) => item.book.toString() === bookId.toString()
    );

    if (existingItemIndex > -1) {
      // Update quantity
      cart.items[existingItemIndex].quantity += qty;
    } else {
      // Add new item
      cart.items.push({ book: bookId, quantity: qty });
    }

    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate({
      path: 'items.book',
      populate: { path: 'seller', select: SELLER_SAFE_FIELDS }
    });

    res.status(200).json({
      success: true,
      message: 'Item added to cart successfully.',
      data: populatedCart,
      cart: populatedCart // Alias for frontend compatibility
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Set exact quantity (>= 1) for an existing cart item
 * @route   PATCH /api/cart/items/:bookId
 * @access  Private
 */
const updateCartItemQuantity = async (req, res, next) => {
  try {
    const { bookId } = req.params;
    const { quantity } = req.body;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Valid bookId is required.', statusCode: 400 }
      });
    }

    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      return res.status(400).json({
        success: false,
        error: { message: 'Quantity must be an integer of at least 1.', statusCode: 400 }
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        error: { message: 'Cart not found.', statusCode: 404 }
      });
    }

    const existingItemIndex = cart.items.findIndex(
      (item) => item.book.toString() === bookId.toString()
    );

    if (existingItemIndex === -1) {
      return res.status(404).json({
        success: false,
        error: { message: 'Item not found in cart.', statusCode: 404 }
      });
    }

    cart.items[existingItemIndex].quantity = parsedQty;
    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate({
      path: 'items.book',
      populate: { path: 'seller', select: SELLER_SAFE_FIELDS }
    });

    res.status(200).json({
      success: true,
      message: 'Cart quantity updated successfully.',
      data: populatedCart,
      cart: populatedCart
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove an item from cart
 * @route   DELETE /api/cart/items/:bookId
 * @access  Private
 */
const removeFromCart = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Valid bookId is required.', statusCode: 400 }
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        error: { message: 'Cart not found.', statusCode: 404 }
      });
    }

    cart.items = cart.items.filter(
      (item) => item.book.toString() !== bookId.toString()
    );

    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate({
      path: 'items.book',
      populate: { path: 'seller', select: SELLER_SAFE_FIELDS }
    });

    res.status(200).json({
      success: true,
      message: 'Item removed from cart.',
      data: populatedCart,
      cart: populatedCart // Alias for frontend compatibility
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeFromCart
};
