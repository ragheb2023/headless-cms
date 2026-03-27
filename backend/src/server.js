const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const { helmetConfig, corsConfig } = require('./config/security');
const { apiLimiter, authLimiter, publicApiLimiter } = require('./middleware/rateLimiter');

const app = express();

// --------------- Security Middleware ---------------
app.use(helmet(helmetConfig));
app.use(cors(corsConfig));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Global rate limiter for all API routes
app.use('/api/', apiLimiter);

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// --------------- Routes ---------------
// Auth routes (with stricter rate limiting)
app.use('/api/auth', authLimiter, require('./routes/auth.routes'));

// Protected routes (require JWT)
app.use('/api/projects', require('./routes/project.routes'));
app.use('/api/content', require('./routes/content.routes'));

// Public API routes (rate limited per API key)
app.use('/api/public', publicApiLimiter, require('./routes/public.routes'));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('❌ Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// --------------- Database & Server Start ---------------
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = app;
