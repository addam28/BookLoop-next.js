const express = require('express');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// 1. Load environment variables
dotenv.config();

// 2. Import database connection & idempotent admin initializer
const connectDB = require('./config/db');
const { ensurePermanentAdmin } = require('./scripts/setupAdmin');

// Import routes
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const orderRoutes = require('./routes/orderRoutes');
const exchangeRoutes = require('./routes/exchangeRoutes');
const chatRoutes = require('./routes/chatRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const { protect } = require('./middleware/authMiddleware');
const { getSellerAnalytics } = require('./controllers/orderController');

const app = express();
const PORT = process.env.PORT || 5000;

// 3. Configure CORS to allow strictly the origins specified in CLIENT_URLS with credentials enabled
const rawClientUrls = process.env.CLIENT_URLS || '';
const allowedOrigins = rawClientUrls
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, or server-to-server)
    if (!origin) return callback(null, true);

    if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      const error = new Error(`Origin ${origin} not allowed by CORS policy`);
      error.status = 403;
      return callback(error);
    }
  },
  credentials: true, // Enable cookies over CORS
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));

// 4. Disable ETags & prevent stale browser/proxy caching across API user switches
app.set('etag', false);
app.set('trust proxy', 1);
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use(cookieParser());
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Vary', 'Authorization, Cookie');
  next();
});
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'), {
    maxAge: '7d'
  })
);

// 5. API Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/exchanges', exchangeRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.get('/api/seller/analytics', protect, getSellerAnalytics);

// Health Check Route: GET /api/health
// Returns server status, uptime, environment, and database connection status
// Never exposes sensitive credentials like MONGODB_URI or JWT_SECRET
app.get('/api/health', (req, res) => {
  const dbStateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  const dbStatusCode = mongoose.connection.readyState;
  const dbStatus = dbStateMap[dbStatusCode] || 'unknown';
  const isDbConnected = dbStatusCode === 1;

  res.status(isDbConnected ? 200 : 503).json({
    success: isDbConnected,
    service: 'BookLoop Backend API',
    status: isDbConnected ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    database: {
      status: dbStatus,
      connected: isDbConnected,
      name: mongoose.connection.name || 'bookloop'
    },
    environment: process.env.NODE_ENV || 'development'
  });
});

// Root welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to BookLoop Shared Backend API',
    healthCheck: '/api/health',
    version: '1.0.0'
  });
});

// 6. 404 Not Found Handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Cannot ${req.method} ${req.originalUrl}`,
      statusCode: 404
    }
  });
});

// 7. Centralized Error Handling Middleware
// Ensures sensitive information, secrets, or internal stack traces are not leaked
app.use((err, req, res, next) => {
  console.error('[Error Handler]', err);

  const statusCode = err.status || err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  res.status(statusCode).json({
    success: false,
    error: {
      message: err.message || 'Internal Server Error',
      statusCode: statusCode,
      ...(isProduction ? {} : { stack: err.stack })
    }
  });
});

// 8. Start server ONLY after successful database connection
const startServer = async () => {
  try {
    await connectDB();
    const adminBootstrap = await ensurePermanentAdmin({ ignoreMissingPassword: true });
    if (adminBootstrap.created) {
      console.log(`[BookLoop Server] Initialized permanent admin account: ${adminBootstrap.user.email}`);
    }
    const server = app.listen(PORT, () => {
      console.log(`[BookLoop Server] Running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
    });

    // Graceful shutdown
    const handleShutdown = async (signal) => {
      console.log(`\n[BookLoop Server] Received ${signal}. Closing gracefully...`);
      server.close(async () => {
        try {
          await mongoose.connection.close(false);
          console.log('[MongoDB] Connection closed.');
          process.exit(0);
        } catch (closeError) {
          console.error('[MongoDB] Error during close:', closeError);
          process.exit(1);
        }
      });
    };

    process.on('SIGINT', () => handleShutdown('SIGINT'));
    process.on('SIGTERM', () => handleShutdown('SIGTERM'));

    return server;
  } catch (error) {
    console.error('[BookLoop Server] Failed to start due to database connection error:', error.message);
    process.exit(1);
  }
};

// Start the server if file is run directly
if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
