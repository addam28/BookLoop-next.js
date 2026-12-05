const express = require('express');
const router = express.Router();

const {
  getBookReviews,
  getReviewEligibility,
  createReview,
  updateReview,
  deleteReview
} = require('../controllers/reviewController');

const { protect } = require('../middleware/authMiddleware');

router.get('/book/:bookId', getBookReviews);
router.get('/eligibility/:bookId', protect, getReviewEligibility);
router.post('/', protect, createReview);
router.put('/:id', protect, updateReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;
