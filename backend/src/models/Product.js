const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  description: { type: String },
  shortDescription: { type: String },
  price_usd: { type: Number, required: true },
  price_pkr: { type: Number },
  originalPrice_usd: { type: Number },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  amazon_url: { type: String, required: true },
  images: [{ url: String, public_id: String }],
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  pros: [String],
  cons: [String],
  tags: [String],
  brand: String,
  isFeatured: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  clickCount: { type: Number, default: 0 },
  stock: { type: Number, default: 999 },
  createdAt: { type: Date, default: Date.now }
});

// Text index for search
productSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Product', productSchema);
