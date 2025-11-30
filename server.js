require('dotenv').config();
const app = require('./src/app');
const appConfig = require('./src/config/app.config');

const PORT = appConfig.port;

app.listen(PORT, () => {
  console.log(`📚 ${appConfig.appName} is running!`);
  console.log(`🚀 Server started on http://localhost:${PORT}`);
  console.log(`⭐ Available routes:`);
  console.log(`   GET  / - Home page`);
  console.log(`   GET  /api/books - Get all books`);
  console.log(`   GET  /api/books/search - Search books`);
  console.log(`   GET  /api/books/:id - Get book by ID`);
  console.log(`   POST /api/recommendations - Get book recommendations`);
  console.log(`   GET  /api/stats - Get reading statistics`);
});