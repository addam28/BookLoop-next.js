const express = require('express');
const router = express.Router();

const {
  getMyConversations,
  startOrGetConversation,
  getConversationById,
  sendMessage
} = require('../controllers/chatController');

const { protect } = require('../middleware/authMiddleware');

// All chat routes require authentication; privacy is strictly enforced per buyer/seller
router.use(protect);

router.get('/', getMyConversations);
router.post('/start', startOrGetConversation);
router.get('/:id', getConversationById);
router.post('/:id/messages', sendMessage);

module.exports = router;
