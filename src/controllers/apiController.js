const { loadData, saveData, generateRecommendations, calculateReadingStats } = require('../utils/helpers');

// Get all books
exports.getAllBooks = (req, res) => {
  try {
    const data = loadData('../../data/data.json');
    res.json({
      success: true,
      data: data.books,
      count: data.books.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching books',
      error: error.message
    });
  }
};

// Get book by ID
exports.getBookById = (req, res) => {
  try {
    const { id } = req.params;
    const data = loadData('../../data/data.json');
    const book = data.books.find(book => book.id === id);
    
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }
    
    res.json({
      success: true,
      data: book
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching book',
      error: error.message
    });
  }
};

// Search books
exports.searchBooks = (req, res) => {
  try {
    const { query, genre, minRating, maxPages } = req.query;
    const data = loadData('../../data/data.json');
    
    let results = data.books;
    
    // Apply filters using array methods
    if (query) {
      results = results.filter(book => 
        book.title.toLowerCase().includes(query.toLowerCase()) ||
        book.author.toLowerCase().includes(query.toLowerCase()) ||
        book.description.toLowerCase().includes(query.toLowerCase())
      );
    }
    
    if (genre) {
      results = results.filter(book => book.genre === genre);
    }
    
    if (minRating) {
      results = results.filter(book => book.rating >= parseFloat(minRating));
    }
    
    if (maxPages) {
      results = results.filter(book => book.pages <= parseInt(maxPages));
    }
    
    res.json({
      success: true,
      data: results,
      count: results.length,
      filters: { query, genre, minRating, maxPages }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching books',
      error: error.message
    });
  }
};

// Add new book
exports.addBook = (req, res) => {
  try {
    const { title, author, genre, pages, rating, year, description } = req.body;
    
    // Validation
    if (!title || !author || !genre || !pages || !rating || !year || !description) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }
    
    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }
    
    const data = loadData('../../data/data.json');
    
    // Create new book
    const newBook = {
      id: Date.now().toString(), // Simple ID generation
      title,
      author,
      genre,
      pages: parseInt(pages),
      rating: parseFloat(rating),
      year: parseInt(year),
      description
    };
    
    // Add to books array
    data.books.push(newBook);
    
    // Save data
    saveData('../../data/data.json', data);
    
    res.json({
      success: true,
      message: 'Book added successfully',
      data: newBook
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding book',
      error: error.message
    });
  }
};

// Delete book
exports.deleteBook = (req, res) => {
  try {
    const { id } = req.params;
    const data = loadData('../../data/data.json');
    
    // Find book index
    const bookIndex = data.books.findIndex(book => book.id === id);
    
    if (bookIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }
    
    // Remove book
    data.books.splice(bookIndex, 1);
    
    // Save data
    saveData('../../data/data.json', data);
    
    res.json({
      success: true,
      message: 'Book deleted successfully'
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting book',
      error: error.message
    });
  }
};

// Submit user preferences and get recommendations
exports.submitPreferences = (req, res) => {
  try {
    const { favoriteGenres, maxPages, minRating, readBooks } = req.body;
    
    // Validate input
    if (!favoriteGenres || !Array.isArray(favoriteGenres) || favoriteGenres.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one favorite genre'
      });
    }
    
    if (!maxPages || maxPages < 1) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid maximum page count'
      });
    }
    
    if (!minRating || minRating < 1 || minRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid minimum rating (1-5)'
      });
    }
    
    const data = loadData('../../data/data.json');
    const userPreferences = {
      id: Date.now().toString(),
      favoriteGenres,
      maxPages: parseInt(maxPages),
      minRating: parseFloat(minRating),
      readBooks: readBooks || [],
      submittedAt: new Date().toISOString()
    };
    
    // Generate recommendations
    const recommendations = generateRecommendations(userPreferences, data.books);
    
    // Save user preferences
    data.userPreferences.push(userPreferences);
    data.recommendations.push({
      id: userPreferences.id,
      recommendations,
      generatedAt: new Date().toISOString()
    });
    
    saveData('../../data/data.json', data);
    
    res.json({
      success: true,
      message: 'Recommendations generated successfully!',
      data: {
        preferences: userPreferences,
        recommendations: recommendations,
        stats: {
          totalRecommended: recommendations.length,
          genres: favoriteGenres,
          criteria: {
            maxPages,
            minRating
          }
        }
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating recommendations',
      error: error.message
    });
  }
};

// Get reading statistics
exports.getReadingStats = (req, res) => {
  try {
    const data = loadData('../../data/data.json');
    const stats = calculateReadingStats(data.books);
    
    res.json({
      success: true,
      data: {
        totalBooks: data.books.length,
        statistics: stats,
        genreDistribution: stats ? stats.genres : {}
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error calculating statistics',
      error: error.message
    });
  }
};