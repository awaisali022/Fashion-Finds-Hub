const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { errorHandler } = require('./middleware/errorHandler');

// Route files
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const blogRoutes = require('./routes/blogRoutes');
const orderRoutes = require('./routes/orderRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const newsletterRoutes = require('./routes/newsletterRoutes');
const supabaseRoutes = require('./routes/supabaseRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');

const app = express();

// Set security HTTP headers
app.use(helmet());

// Enable CORS
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

// Body parser, reading data from body into req.body
app.use(express.json({ limit: '10mb' }));

// Global Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  message: 'Too many requests from this IP, please try again in an hour!'
});
app.use('/api', limiter);

// Health check route
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: Date.now() });
});

// Mount routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/blog', blogRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/newsletter', newsletterRoutes);
app.use('/api/v1/supabase', supabaseRoutes);
app.use('/api/v1/chatbot', chatbotRoutes);

// Search Route (Global search placeholder here, actual logic in search controller or products)
app.get('/api/v1/search', require('./controllers/productController').globalSearch);

// Upload Route
app.use('/api/v1/upload', require('./routes/uploadRoutes'));

// Handle undefined routes
app.all('*', (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Can't find ${req.originalUrl} on this server!`
  });
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;
