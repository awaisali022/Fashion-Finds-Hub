const Order = require('../models/Order');
const mongoose = require('mongoose');

exports.createOrder = async (req, res, next) => {
  try {
    const { items, totalAmount, currency, userEmail } = req.body;
    
    // Generate a unique session ID if not provided (for tracking the affiliate journey)
    const sessionId = req.body.sessionId || `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    if (mongoose.connection.readyState !== 1) {
      const mockOrder = {
        _id: 'mock_ord_' + Math.floor(100000 + Math.random() * 900000),
        sessionId,
        items,
        totalAmount,
        currency: currency || 'USD',
        userEmail,
        status: req.body.status || 'completed',
        createdAt: new Date()
      };
      return res.status(201).json({ success: true, data: mockOrder });
    }

    const order = await Order.create({
      sessionId,
      items,
      totalAmount,
      currency,
      userEmail,
      status: req.body.status || 'redirected_to_amazon'
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

exports.getOrders = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const mockOrders = [
        {
          _id: 'mock_ord_28182',
          sessionId: 'sess_19192',
          items: [
            {
              product: { title: 'Sony WH-1000XM4 Wireless Headphones', price_usd: 348 },
              quantity: 1
            }
          ],
          totalAmount: 348,
          currency: 'USD',
          userEmail: 'customer@gmail.com',
          status: 'completed',
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
        },
        {
          _id: 'mock_ord_39102',
          sessionId: 'sess_38102',
          items: [
            {
              product: { title: 'Kindle Paperwhite', price_usd: 139 },
              quantity: 2
            }
          ],
          totalAmount: 278,
          currency: 'USD',
          userEmail: 'bookworm@gmail.com',
          status: 'completed',
          createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000)
        }
      ];
      return res.status(200).json({ success: true, count: mockOrders.length, data: mockOrders });
    }

    const orders = await Order.find().sort('-createdAt').populate('items.product', 'title price_usd images');
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({
        success: true,
        data: {
          _id: req.params.id,
          sessionId: 'sess_mock',
          items: [],
          totalAmount: 0,
          currency: 'USD',
          userEmail: 'mock@example.com',
          status: 'completed',
          createdAt: new Date()
        }
      });
    }

    const order = await Order.findById(req.params.id).populate('items.product', 'title price_usd images');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['pending', 'redirected_to_amazon', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({
        success: true,
        data: {
          _id: req.params.id,
          status
        }
      });
    }

    const order = await Order.findByIdAndUpdate(req.params.id, { status }, {
      new: true,
      runValidators: true
    });

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};
