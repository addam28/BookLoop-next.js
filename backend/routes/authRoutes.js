const express = require('express');
const router = express.Router();

const {
  register,
  login,
  logout,
  getMe,
  getPublicSellerProfile
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

// Public endpoints
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/seller/:id', getPublicSellerProfile);

// Protected endpoint
router.get('/me', protect, getMe);

module.exports = router;
