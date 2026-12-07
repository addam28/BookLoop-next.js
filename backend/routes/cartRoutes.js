const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeFromCart
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

// All cart routes are protected
router.use(protect);

router.get('/', getCart);
router.post('/items', addToCart);
router.patch('/items/:bookId', updateCartItemQuantity);
router.delete('/items/:bookId', removeFromCart);

module.exports = router;
