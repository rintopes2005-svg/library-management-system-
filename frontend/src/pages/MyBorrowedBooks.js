import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function MyBorrowedBooks() {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) return;

    axios.get('http://localhost:5000/api/issues/my-history', {
      headers: { Authorization: `Bearer ${user.token}` }
    })
    .then(r => setHistory(r.data))
    .catch(err => console.error(err))
    .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? history : history.filter(i => i.status === filter);

  return (
    <div>
      <div className="page-header">
        <h1>📚 My Borrowed Books</h1>
        <span style={{color:'#666'}}>{history.length} total records</span>
      </div>
      <div className="search-bar">
        {['all','issued','overdue','returned'].map(s => (
          <button key={s} className={`btn ${filter === s ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(s)} style={{flex:'none'}}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      {loading ? <div className="loading">Loading...</div> :
        filtered.length === 0 ? 
        <div className="card" style={{textAlign:'center',color:'#666'}}>
          No records found.
        </div> :
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Book</th><th>Author</th><th>Issue Date</th>
                  <th>Due Date</th><th>Return Date</th><th>Status</th><th>Fine</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(issue => (
                  <tr key={issue._id}>
                    <td><strong>{issue.book?.title}</strong></td>
                    <td>{issue.book?.author}</td>
                    <td>{new Date(issue.issueDate).toLocaleDateString()}</td>
                    <td>{new Date(issue.dueDate).toLocaleDateString()}</td>
                    <td>{issue.returnDate ? new Date(issue.returnDate).toLocaleDateString() : '—'}</td>
                    <td>
                      <span className={`badge ${
                        issue.status === 'returned' ? 'badge-success' :
                        issue.status === 'overdue' ? 'badge-danger' : 'badge-info'
                      }`}>{issue.status}</span>
                    </td>
                    <td>
                      {issue.fine > 0 ?
                        <span className={`badge ${issue.finePaid ? 'badge-success' : 'badge-warning'}`}>
                          ₹{issue.fine} {issue.finePaid ? '(Paid)' : '(Pending)'}
                        </span> : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  );
}