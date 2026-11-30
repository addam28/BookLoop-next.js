const express = require('express');
const router = express.Router();
const {
  createExchange,
  getMyExchanges,
  updateExchangeStatus
} = require('../controllers/exchangeController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', createExchange);
router.get('/', getMyExchanges);
router.patch('/:id/status', updateExchangeStatus);

module.exports = router;
