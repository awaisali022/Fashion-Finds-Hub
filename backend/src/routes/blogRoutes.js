const express = require('express');
const {
  getBlogPosts, getBlogPostBySlug, createBlogPost, updateBlogPost, deleteBlogPost
} = require('../controllers/blogController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/slug/:slug', getBlogPostBySlug);

// Custom middleware to optionally check if admin token is present
const optionalAuth = (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

router.route('/')
  .get(optionalAuth, getBlogPosts)
  .post(protect, createBlogPost);

router.route('/:id')
  .put(protect, updateBlogPost)
  .delete(protect, deleteBlogPost);

module.exports = router;
