const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getMySales,
  getOrderById
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', createOrder);
router.get('/my-orders', getMyOrders);
router.get('/sales', getMySales);
router.get('/:id', getOrderById);

module.exports = router;
