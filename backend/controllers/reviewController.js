const mongoose = require('mongoose');
const Review = require('../models/Review');
const Book = require('../models/Book');
const Order = require('../models/Order');

const REVIEWER_SAFE_FIELDS = 'name department semester university avatar';

/**
 * Recompute averageRating and reviewCount for a book from MongoDB Review records.
 */
async function recalculateBookRating(bookId) {
  const objectId = new mongoose.Types.ObjectId(bookId);
  const stats = await Review.aggregate([
    { $match: { book: objectId } },
    {
      $group: {
        _id: '$book',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 }
      }
    }
  ]);

  const avg = stats[0] ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const count = stats[0] ? stats[0].count : 0;

  await Book.findByIdAndUpdate(bookId, {
    averageRating: avg,
    reviewCount: count
  });

  return { averageRating: avg, reviewCount: count };
}

/**
 * @desc    Get all reviews and rating distribution for a book
 * @route   GET /api/reviews/book/:bookId
 * @access  Public
 */
const getBookReviews = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid bookId format.', statusCode: 400 }
      });
    }

    const reviews = await Review.find({ book: bookId })
      .populate('user', REVIEWER_SAFE_FIELDS)
      .sort({ createdAt: -1 })
      .lean();

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let totalScore = 0;
    for (const r of reviews) {
      totalScore += r.rating;
      if (distribution[r.rating] !== undefined) {
        distribution[r.rating] += 1;
      }
    }

    const reviewCount = reviews.length;
    const averageRating = reviewCount > 0 ? Math.round((totalScore / reviewCount) * 10) / 10 : 0;

    res.status(200).json({
      success: true,
      reviews,
      data: reviews,
      summary: {
        averageRating,
        reviewCount,
        distribution
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Check if the authenticated user is eligible to review a book
 * @route   GET /api/reviews/eligibility/:bookId
 * @access  Private
 */
const getReviewEligibility = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid bookId format.', statusCode: 400 }
      });
    }

    const [completedOrder, existingReview] = await Promise.all([
      Order.findOne({
        buyer: req.user._id,
        book: bookId,
        status: 'completed'
      })
        .select('_id createdAt updatedAt')
        .lean(),
      Review.findOne({
        book: bookId,
        user: req.user._id
      })
        .populate('user', REVIEWER_SAFE_FIELDS)
        .lean()
    ]);

    res.status(200).json({
      success: true,
      hasCompletedOrder: Boolean(completedOrder),
      alreadyReviewed: Boolean(existingReview),
      canReview: Boolean(completedOrder) && !existingReview,
      existingReview: existingReview || null
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit a verified-buyer book review (1-5 stars + comment)
 * @route   POST /api/reviews
 * @access  Private (Verified Buyer with completed order only)
 */
const createReview = async (req, res, next) => {
  try {
    const { bookId, rating, comment } = req.body;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Valid bookId is required.', statusCode: 400 }
      });
    }

    const parsedRating = Number(rating);
    if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({
        success: false,
        error: { message: 'Rating must be an integer between 1 and 5.', statusCode: 400 }
      });
    }

    if (!comment || typeof comment !== 'string' || comment.trim().length < 3) {
      return res.status(400).json({
        success: false,
        error: { message: 'Review comment must be at least 3 characters long.', statusCode: 400 }
      });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        error: { message: 'Book not found.', statusCode: 404 }
      });
    }

    // Verified buyer check: user must have a completed order for this book
    const completedOrder = await Order.findOne({
      buyer: req.user._id,
      book: book._id,
      status: 'completed'
    });

    if (!completedOrder) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Only verified buyers who have completed an order for this book can submit a review.',
          statusCode: 403
        }
      });
    }

    // Duplicate check
    const existing = await Review.findOne({ book: book._id, user: req.user._id });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: {
          message: 'You have already reviewed this book. You can edit your existing review instead.',
          statusCode: 409
        }
      });
    }

    const review = await Review.create({
      book: book._id,
      user: req.user._id,
      order: completedOrder._id,
      rating: parsedRating,
      comment: comment.trim()
    });

    const summary = await recalculateBookRating(book._id);
    const populatedReview = await Review.findById(review._id)
      .populate('user', REVIEWER_SAFE_FIELDS)
      .lean();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully.',
      review: populatedReview,
      data: populatedReview,
      summary
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: { message: 'Duplicate review is not allowed.', statusCode: 409 }
      });
    }
    next(error);
  }
};

/**
 * @desc    Edit own book review
 * @route   PUT /api/reviews/:id
 * @access  Private (Review owner only)
 */
const updateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid review ID format.', statusCode: 400 }
      });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        error: { message: 'Review not found.', statusCode: 404 }
      });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied. You can only edit your own review.', statusCode: 403 }
      });
    }

    if (rating !== undefined) {
      const parsedRating = Number(rating);
      if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
        return res.status(400).json({
          success: false,
          error: { message: 'Rating must be an integer between 1 and 5.', statusCode: 400 }
        });
      }
      review.rating = parsedRating;
    }

    if (comment !== undefined) {
      if (typeof comment !== 'string' || comment.trim().length < 3) {
        return res.status(400).json({
          success: false,
          error: { message: 'Review comment must be at least 3 characters long.', statusCode: 400 }
        });
      }
      review.comment = comment.trim();
    }

    await review.save();
    const summary = await recalculateBookRating(review.book);
    const populatedReview = await Review.findById(review._id)
      .populate('user', REVIEWER_SAFE_FIELDS)
      .lean();

    res.status(200).json({
      success: true,
      message: 'Review updated successfully.',
      review: populatedReview,
      data: populatedReview,
      summary
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete own book review
 * @route   DELETE /api/reviews/:id
 * @access  Private (Review owner or admin)
 */
const deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid review ID format.', statusCode: 400 }
      });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        error: { message: 'Review not found.', statusCode: 404 }
      });
    }

    const isOwner = review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied. You can only delete your own review.', statusCode: 403 }
      });
    }

    const bookId = review.book;
    await Review.findByIdAndDelete(id);
    const summary = await recalculateBookRating(bookId);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully.',
      deletedId: id,
      summary
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBookReviews,
  getReviewEligibility,
  createReview,
  updateReview,
  deleteReview,
  recalculateBookRating
};
