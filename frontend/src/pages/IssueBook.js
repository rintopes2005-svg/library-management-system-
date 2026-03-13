import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';

const API = 'http://localhost:5000/api';

export default function IssueBook() {
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [issues, setIssues] = useState([]);
  const [form, setForm] = useState({ bookId: '', memberId: '' });
  const [loading, setLoading] = useState(false);
  const [bookSearch, setBookSearch] = useState('');

  const getToken = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return user ? user.token : '';
  };

  const headers = { Authorization: `Bearer ${getToken()}` };

  const fetchAll = async () => {
    try {
      const [b, m, i] = await Promise.all([
        axios.get(`${API}/books`, { headers }),
        axios.get(`${API}/members`, { headers }),
        axios.get(`${API}/issues`, { headers })
      ]);
      setBooks(b.data);
      setMembers(m.data);
      setIssues(i.data.filter(x => x.status !== 'returned'));
    } catch (err) {
      toast.error('Error loading data');
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleIssue = async (e) => {
    e.preventDefault();
    if (!form.bookId || !form.memberId) return toast.error('Select both book and member');
    setLoading(true);
    try {
      await axios.post(`${API}/issues`, form, { headers });
      toast.success('Book issued successfully!');
      setForm({ bookId: '', memberId: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error issuing book');
    } finally { setLoading(false); }
  };

  const handleReturn = async (issueId, bookTitle) => {
    if (!window.confirm(`Confirm return of "${bookTitle}"?`)) return;
    try {
      const { data } = await axios.put(`${API}/issues/${issueId}/return`, {}, { headers });
      if (data.calculatedFine > 0) {
        toast.success(`Book returned. Fine: ₹${data.calculatedFine} for ${data.daysLate} days late`, { duration: 5000 });
      } else {
        toast.success('Book returned successfully!');
      }
      fetchAll();
    } catch { toast.error('Error processing return'); }
  };

  const filteredBooks = books.filter(b =>
    b.title.toLowerCase().includes(bookSearch.toLowerCase()) ||
    b.author.toLowerCase().includes(bookSearch.toLowerCase())
  );

  return (
    <div>
      <h1 style={{marginBottom: 24, color:'#1a1a2e'}}>📤 Issue / Return Books</h1>
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:20}}>
        <div className="card">
          <h3 style={{marginBottom:16}}>Issue Book to Member</h3>
          <form onSubmit={handleIssue}>
            <div className="form-group">
              <label>Search Book</label>
              <input placeholder="Search by title or author..." value={bookSearch} onChange={e => setBookSearch(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Select Book * ({filteredBooks.length} available)</label>
              <select value={form.bookId} onChange={e => setForm({...form, bookId: e.target.value})} required>
                <option value="">-- Select Book --</option>
                {filteredBooks.map(b => (
                  <option key={b._id} value={b._id} disabled={b.availableCopies === 0}>
                    {b.title} by {b.author} {b.availableCopies === 0 ? '(Unavailable)' : `(${b.availableCopies} left)`}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Select Member * ({members.length} members)</label>
              <select value={form.memberId} onChange={e => setForm({...form, memberId: e.target.value})} required>
                <option value="">-- Select Member --</option>
                {members.map(m => <option key={m._id} value={m._id}>{m.name} ({m.membershipId})</option>)}
              </select>
            </div>
            <p style={{fontSize:'0.8rem',color:'#666',marginBottom:12}}>📅 Due date will be 14 days from today</p>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Processing...' : 'Issue Book'}</button>
          </form>
        </div>
        <div className="card">
          <h3 style={{marginBottom:16}}>Currently Issued ({issues.length})</h3>
          <div style={{maxHeight:400, overflowY:'auto'}}>
            {issues.length === 0 ? <p style={{color:'#666'}}>No books currently issued</p> :
              issues.map(issue => (
                <div key={issue._id} style={{padding:'12px 0', borderBottom:'1px solid #f0f0f0'}}>
                  <p><strong>{issue.book?.title}</strong></p>
                  <p style={{fontSize:'0.85rem', color:'#666'}}>{issue.member?.name} • {issue.member?.membershipId}</p>
                  <p style={{fontSize:'0.8rem', color: issue.status === 'overdue' ? '#dc3545' : '#666'}}>
                    Due: {new Date(issue.dueDate).toLocaleDateString()}{issue.status === 'overdue' && ' ⚠️ OVERDUE'}
                  </p>
                  <button className="btn btn-success btn-sm" style={{marginTop:6}} onClick={() => handleReturn(issue._id, issue.book?.title)}>Return Book</button>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  );
}