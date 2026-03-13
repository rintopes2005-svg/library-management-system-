import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getBooks } from '../utils/api';

export default function Home() {
  const { user } = useAuth();
  const [featuredBooks, setFeaturedBooks] = useState([]);

  useEffect(() => {
    getBooks().then(r => setFeaturedBooks(r.data.slice(0, 6))).catch(() => {});
  }, []);

  return (
    <div>
      <div className="hero">
        <h1>📚 Digital Library System</h1>
        <p>Browse thousands of books, borrow them online, and manage your reading journey.</p>
        <div className="hero-btns">
          <Link to="/books" className="btn btn-primary">Browse Books</Link>
          {!user && <Link to="/register" className="btn btn-secondary" style={{background:'rgba(255,255,255,0.2)',color:'white'}}>Join Now</Link>}
          {user?.role === 'member' && <Link to="/dashboard" className="btn btn-secondary" style={{background:'rgba(255,255,255,0.2)',color:'white'}}>My Dashboard</Link>}
          {user?.role === 'librarian' && <Link to="/librarian" className="btn btn-secondary" style={{background:'rgba(255,255,255,0.2)',color:'white'}}>Librarian Dashboard</Link>}
        </div>
      </div>

      {featuredBooks.length > 0 && (
        <div>
          <h2 style={{marginBottom: 20, color: '#1a1a2e'}}>Recently Added Books</h2>
          <div className="card-grid">
            {featuredBooks.map(book => (
              <div key={book._id} className="book-card">
                <div className="category">{book.category}</div>
                <h3>{book.title}</h3>
                <p className="author">by {book.author}</p>
                <p className={`copies ${book.availableCopies === 0 ? 'none' : ''}`}>
                  {book.availableCopies === 0 ? '❌ Not Available' : `✅ ${book.availableCopies} copies available`}
                </p>
              </div>
            ))}
          </div>
          <div style={{textAlign:'center', marginTop: 20}}>
            <Link to="/books" className="btn btn-primary">View All Books →</Link>
          </div>
        </div>
      )}

      <div className="stats-grid" style={{marginTop: 40}}>
        <div className="stat-card"><h3>📖</h3><p>Browse by title, author, or category</p></div>
        <div className="stat-card"><h3>🔄</h3><p>Borrow up to 3 books at a time</p></div>
        <div className="stat-card"><h3>📅</h3><p>14-day borrowing period</p></div>
        <div className="stat-card"><h3>💰</h3><p>₹5/day fine for late returns</p></div>
      </div>
    </div>
  );
}
