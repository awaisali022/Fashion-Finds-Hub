const express = require('express');
const { testConnection, syncProductsToSupabase } = require('../controllers/supabaseController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/db-test', testConnection);
router.post('/sync', protect, syncProductsToSupabase);

module.exports = router;
