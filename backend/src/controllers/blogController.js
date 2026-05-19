const BlogPost = require('../models/BlogPost');
const slugify = require('slugify');
const mongoose = require('mongoose');

exports.getBlogPosts = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockBlogs } = require('../utils/mockData');
      return res.status(200).json({ success: true, count: mockBlogs.length, data: mockBlogs });
    }

    let query = BlogPost.find({ isPublished: true }).sort('-publishedAt');
    if (req.admin) {
      query = BlogPost.find().sort('-createdAt');
    }

    const posts = await query;
    res.status(200).json({ success: true, count: posts.length, data: posts });
  } catch (error) {
    next(error);
  }
};

exports.getBlogPostBySlug = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockBlogs } = require('../utils/mockData');
      const post = mockBlogs.find(p => p.slug === req.params.slug);
      if (!post) return res.status(404).json({ success: false, message: 'Blog post not found' });
      return res.status(200).json({ success: true, data: post });
    }

    const post = await BlogPost.findOne({ slug: req.params.slug }).populate('relatedProducts');
    if (!post) return res.status(404).json({ success: false, message: 'Blog post not found' });

    post.views += 1;
    await post.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

exports.createBlogPost = async (req, res, next) => {
  try {
    if (req.body.title && !req.body.slug) {
      req.body.slug = slugify(req.body.title, { lower: true });
    }
    if (!req.body.author) {
      req.body.author = { name: req.admin.name };
    }
    if (req.body.isPublished && !req.body.publishedAt) {
      req.body.publishedAt = Date.now();
    }

    const post = await BlogPost.create(req.body);
    res.status(201).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

exports.updateBlogPost = async (req, res, next) => {
  try {
    if (req.body.title) {
      req.body.slug = slugify(req.body.title, { lower: true });
    }
    if (req.body.isPublished && !req.body.publishedAt) {
      req.body.publishedAt = Date.now();
    }

    const post = await BlogPost.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!post) return res.status(404).json({ success: false, message: 'Blog post not found' });

    res.status(200).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

exports.deleteBlogPost = async (req, res, next) => {
  try {
    const post = await BlogPost.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Blog post not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
