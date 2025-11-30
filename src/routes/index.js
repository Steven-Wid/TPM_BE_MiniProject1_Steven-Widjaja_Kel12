const express = require('express');
const router = express.Router();
const apiRoutes = require('./apiRoutes');

// Home route
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Personal Book Recommendation Engine API',
    endpoints: {
      books: '/api/books',
      search: '/api/books/search',
      recommendations: '/api/recommendations',
      statistics: '/api/stats'
    },
    version: '1.0.0'
  });
});

// API routes
router.use('/api', apiRoutes);

module.exports = router;