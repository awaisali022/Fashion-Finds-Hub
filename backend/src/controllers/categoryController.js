const Category = require('../models/Category');
const slugify = require('slugify');
const mongoose = require('mongoose');

exports.getCategories = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockCategories } = require('../utils/mockData');
      return res.status(200).json({ success: true, count: mockCategories.length, data: mockCategories });
    }

    const categories = await Category.find({ isActive: true });
    res.status(200).json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    next(error);
  }
};

exports.getCategoryBySlug = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockCategories } = require('../utils/mockData');
      const category = mockCategories.find(c => c.slug === req.params.slug);
      if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
      return res.status(200).json({ success: true, data: category });
    }

    const category = await Category.findOne({ slug: req.params.slug, isActive: true });
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    if (req.body.name && !req.body.slug) {
      req.body.slug = slugify(req.body.name, { lower: true });
    }
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    if (req.body.name) {
      req.body.slug = slugify(req.body.name, { lower: true });
    }
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
