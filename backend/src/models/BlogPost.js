const mongoose = require('mongoose');

const blogPostSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true, required: true },
  content: { type: String, required: true },
  excerpt: String,
  featuredImage: String,
  author: { 
    name: String, 
    avatar: String 
  },
  tags: [String],
  category: String,
  relatedProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  isPublished: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
  readTime: Number,
  publishedAt: Date,
  seo: { 
    metaTitle: String, 
    metaDescription: String 
  }
}, { timestamps: true });

blogPostSchema.index({ title: 'text', content: 'text' });

module.exports = mongoose.model('BlogPost', blogPostSchema);
