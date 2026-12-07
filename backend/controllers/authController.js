const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Book = require('../models/Book');
const Order = require('../models/Order');
const { PERMANENT_ADMIN_EMAIL } = require('../scripts/setupAdmin');

// Helper to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
};

// Helper to detect HTTPS requests (works behind Render/Cloudflare proxy even if NODE_ENV is unset)
const isSecureRequest = (req) => {
  return (
    process.env.NODE_ENV === 'production' ||
    Boolean(req?.secure) ||
    req?.headers?.['x-forwarded-proto'] === 'https'
  );
};

// Helper to set HTTP-only cookie with secure environment-specific settings
const sendTokenCookie = (res, token, req) => {
  const isHttps = isSecureRequest(req);
  const cookieOptions = {
    httpOnly: true,
    secure: isHttps, // HTTPS only in production / behind TLS proxy
    sameSite: isHttps ? 'none' : 'lax', // 'none' needed for cross-site cookies in prod HTTPS
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in ms
  };

  res.cookie('token', token, cookieOptions);
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      department,
      semester,
      university,
      studentId,
      avatar
    } = req.body;

    // 1. Validation & role hardening
    if (req.body.role !== undefined && req.body.role !== 'user') {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Admin or elevated roles cannot be assigned during registration.',
          statusCode: 403
        }
      });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Name is required.', statusCode: 400 }
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Email address is required.', statusCode: 400 }
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        error: { message: 'Please provide a valid email address.', statusCode: 400 }
      });
    }

    if (!password) {
      return res.status(400).json({
        success: false,
        error: { message: 'Password is required.', statusCode: 400 }
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: { message: 'Password must be at least 6 characters.', statusCode: 400 }
      });
    }

    // 2. Check reserved admin email & duplicate email
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail === PERMANENT_ADMIN_EMAIL) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'This email address is reserved for platform administration.',
          statusCode: 403
        }
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: { message: 'An account with this email address already exists.', statusCode: 400 }
      });
    }

    // 3. Create user (password is automatically hashed by User model pre-save hook; role locked to 'user')
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'user',
      department: department ? department.trim() : '',
      semester: semester ? String(semester).trim() : '',
      university: university ? university.trim() : '',
      studentId: studentId ? studentId.trim() : '',
      avatar: avatar && avatar.trim() ? avatar.trim() : undefined
    });

    // 4. Generate token and set cookie
    const token = generateToken(user._id);
    sendTokenCookie(res, token, req);

    // 5. Send safe user response
    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token cookie
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { message: 'Please provide both email and password.', statusCode: 400 }
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        error: {
          message: 'Database connection is currently unavailable. Please try again in a moment.',
          statusCode: 503
        }
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Lean query uses the email index directly without Mongoose document hydration overhead
    const user = await User.findOne({ email: normalizedEmail }).select('+password').lean();
    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid email or password.', statusCode: 401 }
      });
    }

    // Compare bcrypt password (preserves full bcrypt security)
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid email or password.', statusCode: 401 }
      });
    }

    // Generate token and set HTTP-only cookie
    const token = generateToken(user._id);
    sendTokenCookie(res, token, req);

    const { password: _ignoredPassword, ...safeUser } = user;

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: safeUser
    });
  } catch (error) {
    if (
      error?.name === 'MongooseServerSelectionError' ||
      error?.name === 'MongoNetworkError' ||
      error?.name === 'MongoServerSelectionError'
    ) {
      return res.status(503).json({
        success: false,
        error: {
          message: 'Unable to reach the database right now. Please try again shortly.',
          statusCode: 503
        }
      });
    }
    next(error);
  }
};

/**
 * @desc    Log out user & clear authentication cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
const logout = async (req, res, next) => {
  try {
    const isHttps = isSecureRequest(req);

    res.clearCookie('token', {
      httpOnly: true,
      secure: isHttps,
      sameSite: isHttps ? 'none' : 'lax'
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get currently authenticated user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    // req.user is set by protect middleware
    res.status(200).json({
      success: true,
      user: req.user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get public campus seller profile and active listings (never exposes sensitive info)
 * @route   GET /api/auth/seller/:id
 * @access  Public
 */
const getPublicSellerProfile = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid seller ID format.', statusCode: 400 }
      });
    }

    const seller = await User.findById(id)
      .select('name department semester university avatar createdAt')
      .lean();

    if (!seller) {
      return res.status(404).json({
        success: false,
        error: { message: 'Seller profile not found.', statusCode: 404 }
      });
    }

    const [activeBooks, completedSalesCount] = await Promise.all([
      Book.find({ seller: seller._id, status: 'active' })
        .populate('seller', 'name department semester university avatar')
        .sort({ createdAt: -1 })
        .lean(),
      Order.countDocuments({ seller: seller._id, status: 'completed' })
    ]);

    res.status(200).json({
      success: true,
      seller,
      listings: activeBooks,
      stats: {
        activeListingsCount: activeBooks.length,
        completedSalesCount
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  getPublicSellerProfile
};
