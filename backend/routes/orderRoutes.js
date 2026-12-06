const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getMySales,
  getOrderById,
  updateOrderStatus,
  updateOrderPickupDetails,
  getSellerAnalytics
} = require('../controllers/orderController');
const {
  getOrderMessages,
  sendOrderMessage,
  markOrderMessagesRead
} = require('../controllers/orderMessageController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', createOrder);
router.get('/my-orders', getMyOrders);
router.get('/sales', getMySales);
router.get('/seller-analytics', getSellerAnalytics);
router.get('/:id', getOrderById);
router.patch('/:id/status', updateOrderStatus);
router.patch('/:id/pickup-details', updateOrderPickupDetails);
router.get('/:id/messages', getOrderMessages);
router.post('/:id/messages', sendOrderMessage);
router.patch('/:id/messages/read', markOrderMessagesRead);

module.exports = router;
