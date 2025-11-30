const validatePreferences = (req, res, next) => {
  const { favoriteGenres, maxPages, minRating } = req.body;
  const errors = [];

  // Validate favoriteGenres
  if (!favoriteGenres || !Array.isArray(favoriteGenres)) {
    errors.push('Favorite genres must be an array');
  } else if (favoriteGenres.length === 0) {
    errors.push('Please select at least one genre');
  }

  // Validate maxPages
  if (!maxPages || isNaN(maxPages) || maxPages < 1) {
    errors.push('Maximum pages must be a positive number');
  }

  // Validate minRating
  if (!minRating || isNaN(minRating) || minRating < 1 || minRating > 5) {
    errors.push('Minimum rating must be between 1 and 5');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

module.exports = {
  validatePreferences
};