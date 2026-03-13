import React, { useState, useEffect } from 'react';
import { getBooks, getCategories } from '../utils/api';

export default function Books() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      const { data } = await getBooks(params);
      setBooks(data);
    } finally { setLoading(false); }
  };

  useEffect(() => {
    getCategories().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchBooks, 400);
    return () => clearTimeout(t);
  }, [search, category]);

  return (
    <div>
      <div className="page-header">
        <h1>📚 Browse Books</h1>
        <span style={{color:'#666'}}>{books.length} books found</span>
      </div>

      <div className="search-bar">
        <input placeholder="🔍 Search by title, author, or ISBN..." value={search}
          onChange={e => setSearch(e.target.value)} style={{flex: 2}} />
        <select value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="btn btn-secondary" onClick={() => { setSearch(''); setCategory(''); }}>Clear</button>
      </div>

      {loading ? <div className="loading">Loading books...</div> :
        books.length === 0 ? <div className="card" style={{textAlign:'center', color:'#666'}}>No books found matching your search.</div> :
        <div className="card-grid">
          {books.map(book => (
            <div key={book._id} className="book-card">
              <span className="category">{book.category}</span>
              <h3>{book.title}</h3>
              <p className="author">✍️ {book.author}</p>
              {book.description && <p style={{fontSize:'0.8rem', color:'#777', margin:'8px 0'}}>{book.description.slice(0, 80)}{book.description.length > 80 ? '...' : ''}</p>}
              <p style={{fontSize:'0.8rem', color:'#999', marginBottom: 8}}>ISBN: {book.isbn}</p>
              <p className={`copies ${book.availableCopies === 0 ? 'none' : ''}`}>
                {book.availableCopies === 0 ? '❌ Not Available' : `✅ ${book.availableCopies}/${book.totalCopies} available`}
              </p>
            </div>
          ))}
        </div>
      }
    </div>
  );
}
