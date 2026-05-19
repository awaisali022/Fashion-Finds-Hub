const express = require('express');
const {
  subscribe, unsubscribe, getList
} = require('../controllers/newsletterController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/subscribe', subscribe);
router.delete('/unsubscribe', unsubscribe);
router.get('/list', protect, getList);

module.exports = router;
