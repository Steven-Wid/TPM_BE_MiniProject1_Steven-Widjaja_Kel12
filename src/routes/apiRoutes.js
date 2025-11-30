const express = require('express');
const router = express.Router();
const apiController = require('../controllers/apiController');
const { validatePreferences } = require('../middlewares/validator');

// Book routes
router.get('/books', apiController.getAllBooks);
router.get('/books/search', apiController.searchBooks);
router.get('/books/:id', apiController.getBookById);
router.post('/books', apiController.addBook);
router.delete('/books/:id', apiController.deleteBook);

// Recommendation routes
router.post('/recommendations', validatePreferences, apiController.submitPreferences);

// Statistics routes
router.get('/stats', apiController.getReadingStats);

module.exports = router;