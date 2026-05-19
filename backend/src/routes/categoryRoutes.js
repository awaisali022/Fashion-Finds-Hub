const express = require('express');
const {
  getCategories, getCategoryBySlug, createCategory, updateCategory, deleteCategory
} = require('../controllers/categoryController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/slug/:slug', getCategoryBySlug);

router.route('/')
  .get(getCategories)
  .post(protect, createCategory);

router.route('/:id')
  .put(protect, updateCategory)
  .delete(protect, deleteCategory);

module.exports = router;
