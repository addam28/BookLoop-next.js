const Book = require('../models/Book');
const mongoose = require('mongoose');

// Safe projection for populated seller fields (never expose password, roles, etc.)
const SELLER_SAFE_FIELDS = 'name email department semester university studentId avatar';

/**
 * @desc    Get all active book listings with search, filter & pagination
 * @route   GET /api/books
 * @access  Public
 */
const getBooks = async (req, res, next) => {
  try {
    const {
      search,
      category,
      condition,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 12
    } = req.query;

    // Build query criteria
    const query = { status: 'active' };

    // Search by title, author, or ISBN
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { author: searchRegex },
        { ISBN: searchRegex }
      ];
    }

    // Category filter
    if (category && category.trim() && category.toLowerCase() !== 'all') {
      query.category = new RegExp(`^${category.trim()}$`, 'i');
    }

    // Condition filter
    if (condition && condition.trim() && condition.toLowerCase() !== 'all') {
      query.condition = new RegExp(`^${condition.trim()}$`, 'i');
    }

    // Price range filtering
    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined && !isNaN(minPrice)) {
        query.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && !isNaN(maxPrice)) {
        query.price.$lte = Number(maxPrice);
      }
    }

    // Pagination calculations
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    // Sorting options
    let sortOptions = {};
    if (sortBy === 'price-low') {
      sortOptions = { price: 1 };
    } else if (sortBy === 'price-high') {
      sortOptions = { price: -1 };
    } else if (sortBy === 'oldest') {
      sortOptions = { createdAt: 1 };
    } else {
      // Default: newest first
      sortOptions = { [sortBy]: order === 'asc' ? 1 : -1 };
    }

    const [books, total] = await Promise.all([
      Book.find(query)
        .populate('seller', SELLER_SAFE_FIELDS)
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Book.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: books,
      books, // Alias for frontend compatibility
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
        hasMore: skip + books.length < total
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single book details by ID
 * @route   GET /api/books/:id
 * @access  Public
 */
const getBookById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid Book ID format.', statusCode: 400 }
      });
    }

    const book = await Book.findById(id).populate('seller', SELLER_SAFE_FIELDS);

    if (!book) {
      return res.status(404).json({
        success: false,
        error: { message: 'Book listing not found.', statusCode: 404 }
      });
    }

    res.status(200).json({
      success: true,
      data: book,
      book // Alias for frontend compatibility
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all listings belonging strictly to the currently authenticated seller
 * @route   GET /api/books/my-listings
 * @access  Private (Authenticated User only)
 */
const getMyListings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = { seller: req.user._id };

    if (status && status.trim() && status.toLowerCase() !== 'all') {
      query.status = status.trim().toLowerCase();
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [books, total] = await Promise.all([
      Book.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Book.countDocuments(query)
    ]);

    // Calculate seller metrics dynamically
    const allSellerBooks = await Book.find({ seller: req.user._id }).select('status price').lean();
    const stats = {
      totalBooks: allSellerBooks.length,
      activeListings: allSellerBooks.filter((b) => b.status === 'active').length,
      booksSold: allSellerBooks.filter((b) => b.status === 'sold').length,
      totalRevenue: allSellerBooks
        .filter((b) => b.status === 'sold')
        .reduce((sum, b) => sum + (Number(b.price) || 0), 0)
    };

    res.status(200).json({
      success: true,
      data: books,
      books, // Alias for frontend compatibility
      stats,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new book listing
 * @route   POST /api/books
 * @access  Private (Authenticated User only)
 */
const createBook = async (req, res, next) => {
  try {
    const {
      title,
      author,
      ISBN,
      description,
      category,
      condition,
      price,
      originalPrice,
      image
    } = req.body;

    // 1. Validation
    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Book title is required.', statusCode: 400 }
      });
    }

    if (!author || !author.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Author name is required.', statusCode: 400 }
      });
    }

    if (!category || !category.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Book category is required.', statusCode: 400 }
      });
    }

    if (price === undefined || isNaN(price) || Number(price) < 0) {
      return res.status(400).json({
        success: false,
        error: { message: 'Please provide a valid price (>= 0).', statusCode: 400 }
      });
    }

    // 2. Security requirement: NEVER trust seller ID from request body.
    // Always assign req.user._id verified from token.
    const newBook = await Book.create({
      title: title.trim(),
      author: author.trim(),
      ISBN: ISBN ? ISBN.trim() : '',
      description: description ? description.trim() : '',
      category: category.trim(),
      condition: condition || 'Good',
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : null,
      image: image && image.trim() ? image.trim() : undefined,
      seller: req.user._id, // Enforced authenticated user
      status: 'active'
    });

    const populatedBook = await Book.findById(newBook._id).populate(
      'seller',
      SELLER_SAFE_FIELDS
    );

    res.status(201).json({
      success: true,
      message: 'Book listed successfully.',
      data: populatedBook,
      book: populatedBook // Alias for frontend compatibility
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a book listing (only if owned by authenticated seller)
 * @route   PUT /api/books/:id
 * @access  Private (Listing Owner only)
 */
const updateBook = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid Book ID format.', statusCode: 400 }
      });
    }

    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        error: { message: 'Book listing not found.', statusCode: 404 }
      });
    }

    // Ownership check: seller must match req.user._id
    if (book.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Access denied. You can only update your own book listings.',
          statusCode: 403
        }
      });
    }

    const {
      title,
      author,
      ISBN,
      description,
      category,
      condition,
      price,
      originalPrice,
      image,
      status
    } = req.body;

    if (title !== undefined) book.title = title.trim();
    if (author !== undefined) book.author = author.trim();
    if (ISBN !== undefined) book.ISBN = ISBN.trim();
    if (description !== undefined) book.description = description.trim();
    if (category !== undefined) book.category = category.trim();
    if (condition !== undefined) book.condition = condition;
    if (price !== undefined && !isNaN(price)) book.price = Number(price);
    if (originalPrice !== undefined) book.originalPrice = Number(originalPrice);
    if (image !== undefined) book.image = image.trim();
    if (status !== undefined && ['active', 'sold'].includes(status)) {
      book.status = status;
    }

    await book.save();

    const updatedBook = await Book.findById(id).populate('seller', SELLER_SAFE_FIELDS);

    res.status(200).json({
      success: true,
      message: 'Book listing updated successfully.',
      data: updatedBook,
      book: updatedBook // Alias for frontend compatibility
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a book listing (only if owned by authenticated seller)
 * @route   DELETE /api/books/:id
 * @access  Private (Listing Owner only)
 */
const deleteBook = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid Book ID format.', statusCode: 400 }
      });
    }

    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        error: { message: 'Book listing not found.', statusCode: 404 }
      });
    }

    // Ownership check
    if (book.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Access denied. You can only delete your own book listings.',
          statusCode: 403
        }
      });
    }

    await Book.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Book listing deleted successfully.',
      deletedId: id
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBooks,
  getBookById,
  getMyListings,
  createBook,
  updateBook,
  deleteBook
};
