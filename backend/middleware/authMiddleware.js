const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token = null;

    // 1. Prefer explicit Authorization Bearer header so stale cross-site cookies never override active logins
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }
    // 2. Fallback to HTTP-only cookie
    else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Not authorized. Please log in to access this resource.',
          statusCode: 401
        }
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user without password
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'User belonging to this token no longer exists.',
          statusCode: 401
        }
      });
    }

    // Prevent browser/CDN caching of user-specific authenticated responses
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.vary('Authorization');
    res.vary('Cookie');

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Invalid authorization token.',
          statusCode: 401
        }
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Authorization token has expired. Please log in again.',
          statusCode: 401
        }
      });
    }

    return res.status(500).json({
      success: false,
      error: {
        message: 'Authentication service error.',
        statusCode: 500
      }
    });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: {
        message: 'Forbidden. Admin privileges are required to access this resource.',
        statusCode: 403
      }
    });
  }
  next();
};

module.exports = { protect, requireAdmin };
