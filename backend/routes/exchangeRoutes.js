const express = require('express');
const router = express.Router();
const {
  createExchange,
  getMyExchanges,
  getExchangeById,
  updateExchangeStatus
} = require('../controllers/exchangeController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', createExchange);
router.get('/', getMyExchanges);
router.get('/:id', getExchangeById);
router.patch('/:id/status', updateExchangeStatus);

module.exports = router;
