const API_BASE = 'http://localhost:3000/api';

// Tab Navigation
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.style.display = 'none';
    });
    
    // Show selected tab
    document.getElementById(tabName).style.display = 'block';
    
    // Load content
    if (tabName === 'books') {
        loadAllBooks();
    } else if (tabName === 'stats') {
        loadStatistics();
    } else if (tabName === 'add-book') {
        // Reset form when showing add book tab
        document.getElementById('addBookForm').reset();
        document.getElementById('addBookResult').innerHTML = '';
    }
}

// Load all books
async function loadAllBooks() {
    const booksList = document.getElementById('booksList');
    booksList.innerHTML = '<div class="loading">Loading books...</div>';
    
    try {
        console.log('Fetching books from:', `${API_BASE}/books`);
        const response = await fetch(`${API_BASE}/books`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Books response:', result);
        
        if (result.success) {
            displayBooks(result.data);
        } else {
            booksList.innerHTML = `<p>API Error: ${result.message}</p>`;
        }
    } catch (error) {
        console.error('Error loading books:', error);
        booksList.innerHTML = `<p>Error loading books: ${error.message}</p>`;
    }
}

// Display books with delete buttons
function displayBooks(books) {
    const booksList = document.getElementById('booksList');
    
    if (!books || books.length === 0) {
        booksList.innerHTML = '<p>No books found</p>';
        return;
    }
    
    booksList.innerHTML = books.map(book => `
        <div class="book-card">
            <h3>${book.title}</h3>
            <p><strong>Author:</strong> ${book.author}</p>
            <p><strong>Genre:</strong> ${book.genre} | <strong>Pages:</strong> ${book.pages}</p>
            <p><strong>Rating:</strong> ${book.rating}/5 | <strong>Year:</strong> ${book.year}</p>
            <p>${book.description}</p>
            <div class="book-actions">
                <button class="delete-btn" onclick="deleteBook('${book.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

// Add book form handler
document.getElementById('addBookForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const newBook = {
        title: document.getElementById('bookTitle').value,
        author: document.getElementById('bookAuthor').value,
        genre: document.getElementById('bookGenre').value,
        pages: parseInt(document.getElementById('bookPages').value),
        rating: parseFloat(document.getElementById('bookRating').value),
        year: parseInt(document.getElementById('bookYear').value),
        description: document.getElementById('bookDescription').value
    };
    
    await addNewBook(newBook);
});

// Add new book to API
async function addNewBook(book) {
    const resultDiv = document.getElementById('addBookResult');
    resultDiv.innerHTML = '<div class="loading">Adding book...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/books`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(book)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            resultDiv.innerHTML = `
                <div class="success-message">
                    <h3>✅ Book added successfully!</h3>
                    <p><strong>${book.title}</strong> by ${book.author} has been added to the collection.</p>
                </div>
            `;
            
            // Reset form
            document.getElementById('addBookForm').reset();
            
            // Reload books list to show the new book
            setTimeout(() => {
                showTab('books');
            }, 2000);
            
        } else {
            resultDiv.innerHTML = `
                <div class="error-message">
                    <h3>❌ Error adding book</h3>
                    <p>${result.message}</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Add book error:', error);
        resultDiv.innerHTML = `
            <div class="error-message">
                <h3>❌ Error adding book</h3>
                <p>${error.message}</p>
            </div>
        `;
    }
}

// Delete book function
async function deleteBook(bookId) {
    if (!confirm('Are you sure you want to delete this book?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/books/${bookId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            // Reload books list
            loadAllBooks();
        } else {
            alert('Error deleting book: ' + result.message);
        }
    } catch (error) {
        console.error('Delete book error:', error);
        alert('Error deleting book: ' + error.message);
    }
}

// Search books
async function searchBooks() {
    const searchInput = document.getElementById('searchInput').value;
    
    if (!searchInput) {
        loadAllBooks();
        return;
    }
    
    const booksList = document.getElementById('booksList');
    booksList.innerHTML = '<div class="loading">Searching...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/books/search?query=${encodeURIComponent(searchInput)}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            displayBooks(result.data);
        }
    } catch (error) {
        console.error('Search error:', error);
        booksList.innerHTML = `<p>Search error: ${error.message}</p>`;
    }
}

// Handle recommendations form submission
document.getElementById('preferencesForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const favoriteGenres = Array.from(document.querySelectorAll('input[name="favoriteGenres"]:checked'))
        .map(checkbox => checkbox.value);
    
    const preferences = {
        favoriteGenres: favoriteGenres,
        maxPages: parseInt(document.getElementById('maxPages').value),
        minRating: parseFloat(document.getElementById('minRating').value)
    };
    
    // Validation
    if (favoriteGenres.length === 0) {
        alert('Please select at least one genre!');
        return;
    }
    
    await getRecommendations(preferences);
});

// Get recommendations
async function getRecommendations(preferences) {
    const resultsDiv = document.getElementById('recommendationsResult');
    resultsDiv.innerHTML = '<div class="loading">Finding recommendations...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/recommendations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(preferences)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            displayRecommendations(result.data);
        } else {
            resultsDiv.innerHTML = `<p>Error: ${result.message}</p>`;
        }
    } catch (error) {
        console.error('Recommendation error:', error);
        resultsDiv.innerHTML = `<p>Error: ${error.message}</p>`;
    }
}

// Display recommendations
function displayRecommendations(data) {
    const { recommendations } = data;
    const resultsDiv = document.getElementById('recommendationsResult');
    
    if (!recommendations || recommendations.length === 0) {
        resultsDiv.innerHTML = '<p>No recommendations found. Try different criteria.</p>';
        return;
    }
    
    resultsDiv.innerHTML = `
        <h3>Found ${recommendations.length} recommendations:</h3>
        ${recommendations.map(book => `
            <div class="recommendation-card">
                <h3>${book.title}</h3>
                <p><strong>Author:</strong> ${book.author}</p>
                <p><strong>Genre:</strong> ${book.genre} | <strong>Pages:</strong> ${book.pages}</p>
                <p><strong>Rating:</strong> ${book.rating}/5</p>
                <p>${book.description}</p>
            </div>
        `).join('')}
    `;
}

// Load statistics
async function loadStatistics() {
    const statsContent = document.getElementById('statsContent');
    statsContent.innerHTML = '<div class="loading">Loading statistics...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/stats`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            displayStatistics(result.data);
        }
    } catch (error) {
        console.error('Statistics error:', error);
        statsContent.innerHTML = `<p>Error loading statistics: ${error.message}</p>`;
    }
}

// Display statistics
function displayStatistics(data) {
    const statsContent = document.getElementById('statsContent');
    
    statsContent.innerHTML = `
        <div class="stat-item">
            <h3>Total Books: ${data.totalBooks}</h3>
        </div>
        <div class="stat-item">
            <h3>Average Rating: ${data.statistics ? data.statistics.averageRating.toFixed(1) : '0'}/5</h3>
        </div>
        <div class="stat-item">
            <h3>Total Pages: ${data.statistics ? data.statistics.totalPages : '0'}</h3>
        </div>
        <div class="stat-item">
            <h3>Most Popular Genre: ${data.statistics ? data.statistics.mostCommonGenre : '-'}</h3>
        </div>
    `;
}

// Initialize - show books tab by default
document.addEventListener('DOMContentLoaded', function() {
    showTab('books');
});