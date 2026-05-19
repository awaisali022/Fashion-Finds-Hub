const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const mongoose = require('mongoose');

const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');

    if (mongoose.connection.readyState !== 1) {
      // Offline mode authorization bypass
      req.admin = {
        id: 'mock_admin_1',
        name: 'Demo Admin',
        email: 'admin@store.com',
        role: 'admin'
      };
      return next();
    }

    const admin = await Admin.findById(decoded.id);

    if (!admin) {
      return res.status(401).json({ success: false, message: 'The user belonging to this token does no longer exist.' });
    }

    req.admin = admin;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { protect };
