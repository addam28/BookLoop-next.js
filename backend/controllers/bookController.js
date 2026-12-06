const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Book = require('../models/Book');
const { notifyWishlistPriceChange } = require('../utils/notificationService');
const { selectDefaultBookImage } = require('../utils/bookImages');

const UPLOAD_DIR = path.join(__dirname, '../uploads/books');
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB per file
const ALLOWED_MIME_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
};

// Safe projection for populated seller fields (never expose password, roles, etc.)
const SELLER_SAFE_FIELDS = 'name email department semester university studentId avatar';

function buildSlugInsensitiveRegex(value) {
  const escaped = value.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const flexible = escaped.replace(/[\s-]+/g, '[\\s-]+');
  return new RegExp(`^${flexible}$`, 'i');
}

function sanitizeImagesList(images, fallbackImage) {
  const rawList = Array.isArray(images)
    ? images
    : typeof images === 'string'
    ? images.split(',')
    : [];

  const cleaned = rawList
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)
    .slice(0, 6);

  if (fallbackImage && fallbackImage.trim() && !cleaned.includes(fallbackImage.trim())) {
    cleaned.unshift(fallbackImage.trim());
  }

  return [...new Set(cleaned)].slice(0, 6);
}

/**
 * @desc    Get active book listings with advanced search, filtering, sorting & pagination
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
      availableForExchange,
      seller,
      status = 'active',
      sortBy = 'newest',
      order = 'desc',
      page = 1,
      limit = 24
    } = req.query;

    const query = {};
    if (status && status.toLowerCase() !== 'all') {
      query.status = status.toLowerCase() === 'sold' ? 'sold' : 'active';
    }

    // Search by title, author, ISBN, or category
    if (search && search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchRegex = new RegExp(escapedSearch, 'i');
      query.$or = [
        { title: searchRegex },
        { author: searchRegex },
        { ISBN: searchRegex },
        { category: searchRegex }
      ];
    }

    // Category filter (supports both slugs like "computer-science" and labels like "Computer Science")
    if (category && category.trim() && category.toLowerCase() !== 'all') {
      query.category = buildSlugInsensitiveRegex(category);
    }

    // Condition filter (supports single value or comma-separated values)
    if (condition && condition.trim() && condition.toLowerCase() !== 'all') {
      const conditions = condition
        .split(',')
        .map((c) => c.trim())
        .filter((c) => c && c.toLowerCase() !== 'all');
      if (conditions.length === 1) {
        query.condition = buildSlugInsensitiveRegex(conditions[0]);
      } else if (conditions.length > 1) {
        query.condition = { $in: conditions.map((c) => buildSlugInsensitiveRegex(c)) };
      }
    }

    // Exchange-only filter
    if (availableForExchange === 'true' || availableForExchange === true) {
      query.availableForExchange = true;
    }

    // Seller-specific filter
    if (seller && mongoose.Types.ObjectId.isValid(seller)) {
      query.seller = seller;
    }

    // Price range filtering
    const hasMin = minPrice !== undefined && minPrice !== '' && !isNaN(Number(minPrice));
    const hasMax = maxPrice !== undefined && maxPrice !== '' && !isNaN(Number(maxPrice));
    if (hasMin && hasMax && Number(minPrice) > Number(maxPrice)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Minimum price cannot be greater than maximum price.', statusCode: 400 }
      });
    }
    if (hasMin || hasMax) {
      query.price = {};
      if (hasMin) query.price.$gte = Math.max(0, Number(minPrice));
      if (hasMax) query.price.$lte = Math.max(0, Number(maxPrice));
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 24));
    const skip = (pageNum - 1) * limitNum;

    let sortOptions = { createdAt: -1 };
    if (sortBy === 'price-low') {
      sortOptions = { price: 1, createdAt: -1 };
    } else if (sortBy === 'price-high') {
      sortOptions = { price: -1, createdAt: -1 };
    } else if (sortBy === 'oldest') {
      sortOptions = { createdAt: 1 };
    } else if (sortBy === 'rating') {
      sortOptions = { averageRating: -1, reviewCount: -1, createdAt: -1 };
    } else if (sortBy === 'newest' || sortBy === 'createdAt') {
      sortOptions = { createdAt: order === 'asc' ? 1 : -1 };
    } else {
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
      books,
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
 * @desc    Get single book details by ID along with related category books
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

    const book = await Book.findById(id).populate('seller', SELLER_SAFE_FIELDS).lean();

    if (!book) {
      return res.status(404).json({
        success: false,
        error: { message: 'Book listing not found.', statusCode: 404 }
      });
    }

    const relatedBooks = await Book.find({
      _id: { $ne: book._id },
      status: 'active',
      category: buildSlugInsensitiveRegex(book.category || '')
    })
      .populate('seller', SELLER_SAFE_FIELDS)
      .sort({ averageRating: -1, createdAt: -1 })
      .limit(4)
      .lean();

    res.status(200).json({
      success: true,
      data: book,
      book,
      relatedBooks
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
    const { status, page = 1, limit = 50 } = req.query;

    const query = { seller: req.user._id };

    if (status && status.trim() && status.toLowerCase() !== 'all') {
      query.status = status.trim().toLowerCase();
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [books, total] = await Promise.all([
      Book.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Book.countDocuments(query)
    ]);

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
      books,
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
      isbn,
      description,
      category,
      condition,
      price,
      originalPrice,
      image,
      coverImage,
      images,
      availableForExchange,
      exchangeWishlist,
      edition,
      meetupLocation
    } = req.body;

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

    const primaryImageInput = (image || coverImage || '').trim();
    const galleryImages = sanitizeImagesList(images, primaryImageInput);
    const resolvedPrimary =
      primaryImageInput ||
      galleryImages[0] ||
      selectDefaultBookImage({
        title: title.trim(),
        category: category.trim(),
        ISBN: (ISBN || isbn || '').trim()
      });
    const finalGallery = galleryImages.length > 0 ? galleryImages : [resolvedPrimary];

    const newBook = await Book.create({
      title: title.trim(),
      author: author.trim(),
      ISBN: (ISBN || isbn || '').trim(),
      description: description ? description.trim() : '',
      category: category.trim(),
      condition: condition || 'Good',
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : null,
      image: resolvedPrimary,
      images: finalGallery,
      availableForExchange: Boolean(availableForExchange),
      exchangeWishlist: exchangeWishlist ? exchangeWishlist.trim() : '',
      edition: edition ? edition.trim() : '',
      meetupLocation: meetupLocation ? meetupLocation.trim() : '',
      seller: req.user._id,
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
      book: populatedBook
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

    if (book.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Access denied. You can only update your own book listings.',
          statusCode: 403
        }
      });
    }

    const previousPrice = book.price;

    const {
      title,
      author,
      ISBN,
      isbn,
      description,
      category,
      condition,
      price,
      originalPrice,
      image,
      coverImage,
      images,
      availableForExchange,
      exchangeWishlist,
      edition,
      meetupLocation,
      status
    } = req.body;

    if (title !== undefined) book.title = title.trim();
    if (author !== undefined) book.author = author.trim();
    if (ISBN !== undefined || isbn !== undefined) book.ISBN = (ISBN ?? isbn).trim();
    if (description !== undefined) book.description = description.trim();
    if (category !== undefined) book.category = category.trim();
    if (condition !== undefined) book.condition = condition;
    if (price !== undefined && !isNaN(price) && Number(price) >= 0) book.price = Number(price);
    if (originalPrice !== undefined && !isNaN(originalPrice)) {
      book.originalPrice = Number(originalPrice);
    }
    if (image !== undefined || coverImage !== undefined) {
      const nextImg = (image ?? coverImage ?? '').trim();
      if (nextImg) book.image = nextImg;
    }
    if (images !== undefined) {
      book.images = sanitizeImagesList(images, book.image);
    }
    if (availableForExchange !== undefined) {
      book.availableForExchange = Boolean(availableForExchange);
    }
    if (exchangeWishlist !== undefined) book.exchangeWishlist = exchangeWishlist.trim();
    if (edition !== undefined) book.edition = edition.trim();
    if (meetupLocation !== undefined) book.meetupLocation = meetupLocation.trim();
    if (status !== undefined && ['active', 'sold'].includes(status)) {
      book.status = status;
    }

    await book.save();

    if (price !== undefined && Number(price) !== previousPrice) {
      await notifyWishlistPriceChange({
        book,
        previousPrice,
        newPrice: book.price,
        sellerId: req.user._id
      });
    }

    const updatedBook = await Book.findById(id).populate('seller', SELLER_SAFE_FIELDS);

    res.status(200).json({
      success: true,
      message: 'Book listing updated successfully.',
      data: updatedBook,
      book: updatedBook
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

/**
 * @desc    Upload seller-captured physical book photos (stored under /uploads/books)
 * @route   POST /api/books/upload-images
 * @access  Private (Authenticated Seller)
 */
const uploadBookImages = async (req, res, next) => {
  try {
    const { images } = req.body;

    if (!Array.isArray(images) || images.length === 0) {
      return res.status(400).json({
        success: false,
        error: { message: 'Please provide at least one image to upload.', statusCode: 400 }
      });
    }

    if (images.length > 6) {
      return res.status(400).json({
        success: false,
        error: { message: 'Maximum 6 photos can be uploaded per book listing.', statusCode: 400 }
      });
    }

    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const uploadedUrls = [];

    for (let i = 0; i < images.length; i += 1) {
      const item = images[i];
      const dataUrl = typeof item === 'string' ? item : item?.dataUrl;

      if (typeof dataUrl !== 'string') {
        return res.status(400).json({
          success: false,
          error: { message: `Invalid image payload at index ${i}.`, statusCode: 400 }
        });
      }

      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid image format. Only JPEG, PNG, and WebP images are supported.',
            statusCode: 400
          }
        });
      }

      const mimeType = match[1].toLowerCase();
      const ext = ALLOWED_MIME_EXT[mimeType];
      if (!ext) {
        return res.status(400).json({
          success: false,
          error: {
            message: `Unsupported image type "${mimeType}". Allowed: JPEG, PNG, WebP.`,
            statusCode: 400
          }
        });
      }

      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Each uploaded image must be between 1 byte and 5 MB.',
            statusCode: 400
          }
        });
      }

      const safeUserId = String(req.user._id).replace(/[^a-zA-Z0-9]/g, '');
      const filename = `book-${safeUserId}-${Date.now()}-${i}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
      fs.writeFileSync(path.join(UPLOAD_DIR, filename), buffer);
      uploadedUrls.push(`${baseUrl}/uploads/books/${filename}`);
    }

    res.status(201).json({
      success: true,
      message: `${uploadedUrls.length} image(s) uploaded successfully.`,
      urls: uploadedUrls,
      images: uploadedUrls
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
  deleteBook,
  uploadBookImages
};
