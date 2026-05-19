const Product = require('../models/Product');
const Click = require('../models/Click');
const Order = require('../models/Order');
const mongoose = require('mongoose');

exports.getSummary = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockSummary } = require('../utils/mockData');
      return res.status(200).json({ success: true, data: mockSummary });
    }

    const totalProducts = await Product.countDocuments();
    const totalClicks = await Click.countDocuments();
    const totalOrders = await Order.countDocuments();

    const topProducts = await Product.find().sort('-clickCount').limit(5).select('title clickCount images');

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const clicksToday = await Click.countDocuments({ timestamp: { $gte: startOfToday } });

    const ordersResult = await Order.aggregate([
      { $match: { status: { $in: ['redirected_to_amazon', 'completed'] } } },
      { $group: { _id: null, totalSales: { $sum: '$totalAmount' } } }
    ]);
    const revenueEstimate = ordersResult.length > 0 ? (ordersResult[0].totalSales * 0.05).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        totalClicks,
        totalOrders,
        topProducts,
        clicksToday,
        revenueEstimate
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getClicks = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, count: 0, data: [] });
    }

    const clicks = await Click.find().sort('-timestamp').limit(100).populate('product', 'title');
    res.status(200).json({ success: true, count: clicks.length, data: clicks });
  } catch (error) {
    next(error);
  }
};

exports.getClicksChart = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      // Return 7 days mock chart data
      const mockChart = [
        { _id: '2026-05-12', count: 5 },
        { _id: '2026-05-13', count: 12 },
        { _id: '2026-05-14', count: 8 },
        { _id: '2026-05-15', count: 15 },
        { _id: '2026-05-16', count: 20 },
        { _id: '2026-05-17', count: 14 },
        { _id: '2026-05-18', count: 18 }
      ];
      return res.status(200).json({ success: true, data: mockChart });
    }

    const days = parseInt(req.query.days) || 7;
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - days);

    const clicks = await Click.aggregate([
      { $match: { timestamp: { $gte: dateLimit } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({ success: true, data: clicks });
  } catch (error) {
    next(error);
  }
};

exports.getTopProducts = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { mockSummary } = require('../utils/mockData');
      return res.status(200).json({ success: true, data: mockSummary.topProducts });
    }

    const limit = parseInt(req.query.limit) || 10;
    const products = await Product.find().sort('-clickCount').limit(limit).populate('category', 'name');
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
};
