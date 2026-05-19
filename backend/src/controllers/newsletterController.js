const Newsletter = require('../models/Newsletter');
const mongoose = require('mongoose');

exports.subscribe = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide an email' });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(201).json({ success: true, message: 'Subscribed successfully (Mock Offline Mode)' });
    }

    // Check if exists
    let subscription = await Newsletter.findOne({ email });
    
    if (subscription) {
      if (!subscription.isActive) {
        subscription.isActive = true;
        await subscription.save();
        return res.status(200).json({ success: true, message: 'Resubscribed successfully' });
      }
      return res.status(400).json({ success: false, message: 'Already subscribed' });
    }

    subscription = await Newsletter.create({ email });
    res.status(201).json({ success: true, data: subscription });
  } catch (error) {
    next(error);
  }
};

exports.unsubscribe = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide an email' });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, message: 'Unsubscribed successfully (Mock Offline Mode)' });
    }

    const subscription = await Newsletter.findOneAndUpdate(
      { email },
      { isActive: false },
      { new: true }
    );

    if (!subscription) {
      return res.status(404).json({ success: false, message: 'Subscription not found' });
    }

    res.status(200).json({ success: true, message: 'Unsubscribed successfully' });
  } catch (error) {
    next(error);
  }
};

exports.getList = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const mockList = [
        {
          _id: 'mock_sub_1',
          email: 'customer01@gmail.com',
          subscribedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          isActive: true
        },
        {
          _id: 'mock_sub_2',
          email: 'cardetailing022@gmail.com',
          subscribedAt: new Date(),
          isActive: true
        }
      ];
      return res.status(200).json({ success: true, count: mockList.length, data: mockList });
    }

    const list = await Newsletter.find().sort('-subscribedAt');
    res.status(200).json({ success: true, count: list.length, data: list });
  } catch (error) {
    next(error);
  }
};
