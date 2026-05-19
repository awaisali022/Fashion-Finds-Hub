const express = require('express');
const {
  getSummary, getClicks, getClicksChart, getTopProducts
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All analytics routes should be protected (Admin only)
router.use(protect);

router.get('/summary', getSummary);
router.get('/clicks', getClicks);
router.get('/clicks/chart', getClicksChart);
router.get('/top-products', getTopProducts);

module.exports = router;
