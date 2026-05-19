const mongoose = require('mongoose');

const clickSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  sessionId: String,
  timestamp: { type: Date, default: Date.now },
  userAgent: String,
  referrer: String,
  ip: String
});

module.exports = mongoose.model('Click', clickSchema);
