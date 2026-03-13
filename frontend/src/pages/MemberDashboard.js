import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getIssues, getFines } from '../utils/api';

export default function MemberDashboard() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [fines, setFines] = useState([]);

  useEffect(() => {
    getIssues().then(r => setIssues(r.data)).catch(() => {});
    getFines().then(r => setFines(r.data)).catch(() => {});
  }, []);

  const active = issues.filter(i => i.status !== 'returned');
  const overdue = issues.filter(i => i.status === 'overdue');
  const unpaidFines = fines.filter(f => !f.paid);
  const totalFine = unpaidFines.reduce((sum, f) => sum + f.amount, 0);

  return (
    <div>
      <h1 style={{marginBottom: 8, color:'#1a1a2e'}}>Welcome, {user.name}! 👋</h1>
      <p style={{color:'#666', marginBottom: 24}}>Membership ID: <strong>{user.membershipId}</strong></p>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{active.length}/3</h3>
          <p>Books Currently Borrowed</p>
        </div>
        <div className="stat-card" style={{borderColor: overdue.length > 0 ? '#dc3545' : '#28a745'}}>
          <h3 style={{color: overdue.length > 0 ? '#dc3545' : '#28a745'}}>{overdue.length}</h3>
          <p>Overdue Books</p>
        </div>
        <div className="stat-card" style={{borderColor: totalFine > 0 ? '#ffc107' : '#e94560'}}>
          <h3 style={{color: totalFine > 0 ? '#ffc107' : '#28a745'}}>₹{totalFine}</h3>
          <p>Pending Fine Amount</p>
        </div>
        <div className="stat-card">
          <h3>{issues.length}</h3>
          <p>Total Books Borrowed</p>
        </div>
      </div>

      {active.length > 0 && (
        <div className="card">
          <h3 style={{marginBottom: 16}}>Currently Borrowed Books</h3>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Book</th><th>Due Date</th><th>Status</th></tr></thead>
              <tbody>
                {active.map(issue => (
                  <tr key={issue._id}>
                    <td>{issue.book?.title}<br/><small style={{color:'#666'}}>{issue.book?.author}</small></td>
                    <td>{new Date(issue.dueDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge ${issue.status === 'overdue' ? 'badge-danger' : 'badge-success'}`}>
                        {issue.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card-grid" style={{marginTop: 20}}>
        <Link to="/books" style={{textDecoration:'none'}}>
          <div className="card" style={{textAlign:'center', cursor:'pointer'}}>
            <div style={{fontSize:'2rem', marginBottom:8}}>🔍</div>
            <h3>Search & Browse Books</h3>
            <p style={{color:'#666', marginTop:8}}>Find books by title, author, or category</p>
          </div>
        </Link>
        <Link to="/my-books" style={{textDecoration:'none'}}>
          <div className="card" style={{textAlign:'center', cursor:'pointer'}}>
            <div style={{fontSize:'2rem', marginBottom:8}}>📚</div>
            <h3>My Borrowed Books</h3>
            <p style={{color:'#666', marginTop:8}}>View all borrowed & returned books</p>
          </div>
        </Link>
        <Link to="/my-fines" style={{textDecoration:'none'}}>
          <div className="card" style={{textAlign:'center', cursor:'pointer'}}>
            <div style={{fontSize:'2rem', marginBottom:8}}>💰</div>
            <h3>My Fines</h3>
            <p style={{color:'#666', marginTop:8}}>Track and view your fines</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
