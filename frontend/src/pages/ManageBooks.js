import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getBooks, addBook, updateBook, deleteBook } from '../utils/api';

const EMPTY = { title:'', author:'', isbn:'', category:'', description:'', publisher:'', publishedYear:'', totalCopies:1 };

export default function ManageBooks() {
  const [books, setBooks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const fetch = async () => {
    const { data } = await getBooks(search ? {search} : {});
    setBooks(data);
  };

  useEffect(() => { fetch(); }, [search]);

  const openAdd = () => { setForm(EMPTY); setEditId(null); setShowModal(true); };
  const openEdit = (b) => {
    setForm({ title:b.title, author:b.author, isbn:b.isbn, category:b.category,
      description:b.description||'', publisher:b.publisher||'', publishedYear:b.publishedYear||'', totalCopies:b.totalCopies });
    setEditId(b._id); setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      if (editId) { await updateBook(editId, form); toast.success('Book updated!'); }
      else { await addBook(form); toast.success('Book added!'); }
      setShowModal(false); fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving book');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try { await deleteBook(id); toast.success('Book deleted'); fetch(); }
    catch (err) { toast.error('Cannot delete book'); }
  };

  return (
    <div>
      <div className="page-header">
        <h1>📚 Manage Books</h1>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Book</button>
      </div>

      <div className="search-bar">
        <input placeholder="Search books..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Title</th><th>Author</th><th>ISBN</th><th>Category</th><th>Copies</th><th>Available</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {books.map(book => (
                <tr key={book._id}>
                  <td><strong>{book.title}</strong></td>
                  <td>{book.author}</td>
                  <td style={{fontSize:'0.8rem'}}>{book.isbn}</td>
                  <td><span className="badge badge-info">{book.category}</span></td>
                  <td>{book.totalCopies}</td>
                  <td>
                    <span className={`badge ${book.availableCopies > 0 ? 'badge-success' : 'badge-danger'}`}>
                      {book.availableCopies}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(book)} style={{marginRight:6}}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(book._id, book.title)}>Delete</button>
                  </td>
                </tr>
              ))}
              {books.length === 0 && <tr><td colSpan={7} style={{textAlign:'center',color:'#666'}}>No books found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <h3>{editId ? 'Edit Book' : 'Add New Book'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group"><label>Title *</label><input value={form.title} onChange={e => setForm({...form,title:e.target.value})} required /></div>
                <div className="form-group"><label>Author *</label><input value={form.author} onChange={e => setForm({...form,author:e.target.value})} required /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>ISBN *</label><input value={form.isbn} onChange={e => setForm({...form,isbn:e.target.value})} required /></div>
                <div className="form-group"><label>Category *</label><input value={form.category} onChange={e => setForm({...form,category:e.target.value})} required /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Publisher</label><input value={form.publisher} onChange={e => setForm({...form,publisher:e.target.value})} /></div>
                <div className="form-group"><label>Year</label><input type="number" value={form.publishedYear} onChange={e => setForm({...form,publishedYear:e.target.value})} /></div>
              </div>
              <div className="form-group"><label>Total Copies *</label><input type="number" min="1" value={form.totalCopies} onChange={e => setForm({...form,totalCopies:parseInt(e.target.value)})} required /></div>
              <div className="form-group"><label>Description</label><textarea rows={3} value={form.description} onChange={e => setForm({...form,description:e.target.value})} /></div>
              <div style={{display:'flex',gap:12,marginTop:8}}>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Book'}</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
