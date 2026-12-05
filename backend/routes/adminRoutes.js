const express = require('express');
const router = express.Router();

const {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  deleteUserByAdmin,
  getAllBooksAdmin,
  updateBookStatusAdmin,
  deleteBookAdmin,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  getAllExchangesAdmin,
  updateExchangeStatusAdmin
} = require('../controllers/adminController');

const { protect, requireAdmin } = require('../middleware/authMiddleware');

// Enforce JWT authentication + verified admin role on every admin endpoint
router.use(protect, requireAdmin);

router.get('/stats', getDashboardStats);

router.get('/users', getAllUsers);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUserByAdmin);

router.get('/books', getAllBooksAdmin);
router.patch('/books/:id/status', updateBookStatusAdmin);
router.delete('/books/:id', deleteBookAdmin);

router.get('/orders', getAllOrdersAdmin);
router.patch('/orders/:id/status', updateOrderStatusAdmin);

router.get('/exchanges', getAllExchangesAdmin);
router.patch('/exchanges/:id/status', updateExchangeStatusAdmin);

module.exports = router;
