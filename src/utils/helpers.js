const fs = require('fs');
const path = require('path');

// Load data from JSON file
const loadData = (filePath) => {
  try {
    const data = fs.readFileSync(path.join(__dirname, filePath), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading data:', error);
    return { books: [], userPreferences: [], recommendations: [] };
  }
};

// Save data to JSON file
const saveData = (filePath, data) => {
  try {
    fs.writeFileSync(path.join(__dirname, filePath), JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving data:', error);
    return false;
  }
};

// Generate book recommendations based on user preferences
const generateRecommendations = (userPreferences, allBooks) => {
  const { favoriteGenres, maxPages, minRating, readBooks = [] } = userPreferences;
  
  // Filter books based on preferences using arrow functions and array methods
  const recommendations = allBooks
    .filter(book => 
      // Exclude books already read
      !readBooks.includes(book.id) &&
      // Match favorite genres
      favoriteGenres.includes(book.genre) &&
      // Check page limit
      book.pages <= maxPages &&
      // Check minimum rating
      book.rating >= minRating
    )
    // Sort by rating (highest first)
    .sort((a, b) => b.rating - a.rating)
    // Limit to top 5 recommendations
    .slice(0, 5);

  return recommendations;
};

// Calculate reading statistics
const calculateReadingStats = (books) => {
  if (!books || books.length === 0) return null;
  
  return books.reduce((stats, book) => {
    stats.totalPages += book.pages;
    stats.averageRating = (stats.averageRating * stats.count + book.rating) / (stats.count + 1);
    stats.count++;
    
    // Find most common genre
    stats.genres[book.genre] = (stats.genres[book.genre] || 0) + 1;
    stats.mostCommonGenre = Object.entries(stats.genres)
      .sort(([,a], [,b]) => b - a)[0][0];
    
    return stats;
  }, {
    totalPages: 0,
    averageRating: 0,
    count: 0,
    genres: {},
    mostCommonGenre: ''
  });
};

module.exports = {
  loadData,
  saveData,
  generateRecommendations,
  calculateReadingStats
};