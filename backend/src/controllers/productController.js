const Product = require('../models/Product');
const Click = require('../models/Click');
const APIFeatures = require('../utils/apiFeatures');
const slugify = require('slugify');
const mongoose = require('mongoose');

exports.getProducts = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockProducts } = require('../utils/mockData');
      return res.status(200).json({
        success: true,
        count: mockProducts.length,
        total: mockProducts.length,
        data: mockProducts
      });
    }

    const features = new APIFeatures(Product.find().populate('category', 'name slug'), req.query)
      .search()
      .filter()
      .sort()
      .limitFields()
      .paginate();

    const products = await features.query;
    const countFeatures = new APIFeatures(Product.find(), req.query).search().filter();
    const total = await countFeatures.query.countDocuments();

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockProducts } = require('../utils/mockData');
      const product = mockProducts.find(p => p._id === req.params.id);
      if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
      return res.status(200).json({ success: true, data: product });
    }

    const product = await Product.findById(req.params.id).populate('category', 'name slug');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

exports.getProductBySlug = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockProducts } = require('../utils/mockData');
      const product = mockProducts.find(p => p.slug === req.params.slug);
      if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
      return res.status(200).json({ success: true, data: product });
    }

    const product = await Product.findOne({ slug: req.params.slug }).populate('category', 'name slug');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    if (req.body.title && !req.body.slug) {
      req.body.slug = slugify(req.body.title, { lower: true });
    }

    if (mongoose.connection.readyState !== 1) {
      const { mockProducts, mockCategories } = require('../utils/mockData');
      
      // Find matching category name
      const matchedCat = mockCategories.find(c => c._id === req.body.category) || { name: 'Electronics', slug: 'electronics' };

      const mockProduct = {
        _id: 'mock_prod_' + Math.floor(100000 + Math.random() * 900000),
        title: req.body.title,
        slug: req.body.slug,
        description: req.body.description || '',
        shortDescription: req.body.shortDescription || '',
        price_usd: Number(req.body.price_usd || 0),
        amazon_url: req.body.amazon_url || '',
        images: req.body.images || [{ url: 'https://via.placeholder.com/300' }],
        category: matchedCat,
        clickCount: 0,
        createdAt: new Date(),
        isActive: true
      };
      
      mockProducts.push(mockProduct);
      return res.status(201).json({ success: true, data: mockProduct });
    }

    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    if (req.body.title) {
      req.body.slug = slugify(req.body.title, { lower: true });
    }

    if (mongoose.connection.readyState !== 1) {
      const { mockProducts, mockCategories } = require('../utils/mockData');
      const index = mockProducts.findIndex(p => p._id === req.params.id);
      if (index === -1) return res.status(404).json({ success: false, message: 'Product not found' });
      
      const matchedCat = mockCategories.find(c => c._id === req.body.category) || mockProducts[index].category;

      const updatedProduct = {
        ...mockProducts[index],
        ...req.body,
        category: matchedCat,
        slug: req.body.title ? slugify(req.body.title, { lower: true }) : mockProducts[index].slug
      };

      mockProducts[index] = updatedProduct;
      return res.status(200).json({ success: true, data: updatedProduct });
    }

    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockProducts } = require('../utils/mockData');
      const index = mockProducts.findIndex(p => p._id === req.params.id);
      if (index === -1) return res.status(404).json({ success: false, message: 'Product not found' });
      
      mockProducts.splice(index, 1);
      return res.status(200).json({ success: true, data: {} });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

exports.trackClick = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, data: { clickCount: 99 } });
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    product.clickCount += 1;
    await product.save({ validateBeforeSave: false });

    await Click.create({
      product: product._id,
      sessionId: req.body.sessionId || 'anonymous',
      userAgent: req.headers['user-agent'],
      referrer: req.headers.referer || '',
      ip: req.ip
    });

    res.status(200).json({ success: true, data: { clickCount: product.clickCount } });
  } catch (error) {
    next(error);
  }
};

exports.getFeaturedProducts = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockProducts } = require('../utils/mockData');
      const products = mockProducts.filter(p => p.isFeatured);
      return res.status(200).json({ success: true, count: products.length, data: products });
    }

    const products = await Product.find({ isFeatured: true, isActive: true }).limit(8).populate('category', 'name slug');
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) {
    next(error);
  }
};

exports.getTrendingProducts = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockProducts } = require('../utils/mockData');
      const products = mockProducts.filter(p => p.isTrending);
      return res.status(200).json({ success: true, count: products.length, data: products });
    }

    const products = await Product.find({ isTrending: true, isActive: true }).limit(8).populate('category', 'name slug');
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) {
    next(error);
  }
};

exports.getRelatedProducts = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockProducts } = require('../utils/mockData');
      return res.status(200).json({ success: true, data: mockProducts.slice(0, 3) });
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true
    }).limit(4);

    res.status(200).json({ success: true, data: related });
  } catch (error) {
    next(error);
  }
};

exports.globalSearch = async (req, res, next) => {
  try {
    const query = req.query.q;
    if (!query) return res.status(400).json({ success: false, message: 'Please provide a search query' });

    if (mongoose.connection.readyState !== 1) {
      const { mockProducts, mockBlogs } = require('../utils/mockData');
      return res.status(200).json({
        success: true,
        data: { products: mockProducts, blogs: mockBlogs }
      });
    }

    const products = await Product.find({ $text: { $search: query }, isActive: true }).limit(5);
    const BlogPost = require('../models/BlogPost');
    const blogs = await BlogPost.find({ $text: { $search: query }, isPublished: true }).limit(5);

    res.status(200).json({
      success: true,
      data: { products, blogs }
    });
  } catch (error) {
    next(error);
  }
};
