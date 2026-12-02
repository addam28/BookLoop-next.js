const express = require('express');
const router = express.Router();

const {
  getMyConversations,
  getUnreadSummary,
  startOrGetConversation,
  getConversationById,
  sendMessage,
  markConversationAsRead
} = require('../controllers/chatController');

const { protect } = require('../middleware/authMiddleware');

// All chat routes require authentication; privacy is strictly enforced per buyer/seller
router.use(protect);

router.get('/', getMyConversations);
router.get('/unread-count', getUnreadSummary);
router.post('/start', startOrGetConversation);
router.get('/:id', getConversationById);
router.patch('/:id/read', markConversationAsRead);
router.post('/:id/messages', sendMessage);

module.exports = router;
