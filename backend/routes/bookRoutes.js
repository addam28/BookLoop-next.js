const express = require('express');
const router = express.Router();

const {
  getBooks,
  getBookById,
  getMyListings,
  createBook,
  updateBook,
  deleteBook,
  uploadBookImages
} = require('../controllers/bookController');

const { protect } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getBooks);

// Private route - note: /my-listings must come before /:id so it does not collide with the ObjectId param
router.get('/my-listings', protect, getMyListings);

router.get('/:id', getBookById);

// Protected routes (require valid JWT in cookie or Authorization header)
router.post('/upload-images', protect, uploadBookImages);
router.post('/', protect, createBook);
router.put('/:id', protect, updateBook);
router.delete('/:id', protect, deleteBook);

module.exports = router;
