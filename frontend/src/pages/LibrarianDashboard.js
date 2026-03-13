import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBooks, getMembers, getIssues, getFines } from '../utils/api';

export default function LibrarianDashboard() {
  const [stats, setStats] = useState({ books: 0, members: 0, issued: 0, overdue: 0, fines: 0 });
  const [recentIssues, setRecentIssues] = useState([]);

  useEffect(() => {
    Promise.all([getBooks(), getMembers(), getIssues(), getFines()]).then(([b, m, i, f]) => {
      const issues = i.data;
      const fines = f.data;
      setStats({
        books: b.data.length,
        members: m.data.length,
        issued: issues.filter(x => x.status !== 'returned').length,
        overdue: issues.filter(x => x.status === 'overdue').length,
        fines: fines.filter(x => !x.paid).reduce((s, x) => s + x.amount, 0)
      });
      setRecentIssues(issues.slice(0, 8));
    }).catch(() => {});
  }, []);

  const actions = [
    { to: '/manage-books', icon: '📚', label: 'Manage Books', desc: 'Add, edit, delete books' },
    { to: '/manage-members', icon: '👥', label: 'Manage Members', desc: 'View and manage members' },
    { to: '/issue-book', icon: '📤', label: 'Issue Book', desc: 'Issue book to member' },
    { to: '/view-fines', icon: '💰', label: 'View Fines', desc: 'Track and collect fines' },
  ];

  return (
    <div>
      <h1 style={{marginBottom: 24, color:'#1a1a2e'}}>Librarian Dashboard 📊</h1>

      <div className="stats-grid">
        <div className="stat-card"><h3>{stats.books}</h3><p>Total Books</p></div>
        <div className="stat-card"><h3>{stats.members}</h3><p>Total Members</p></div>
        <div className="stat-card"><h3>{stats.issued}</h3><p>Currently Issued</p></div>
        <div className="stat-card" style={{borderColor:'#dc3545'}}>
          <h3 style={{color:'#dc3545'}}>{stats.overdue}</h3><p>Overdue Returns</p>
        </div>
        <div className="stat-card" style={{borderColor:'#ffc107'}}>
          <h3 style={{color:'#856404'}}>₹{stats.fines}</h3><p>Pending Fines</p>
        </div>
      </div>

      <div className="card-grid">
        {actions.map(a => (
          <Link to={a.to} key={a.to} style={{textDecoration:'none'}}>
            <div className="card" style={{textAlign:'center', cursor:'pointer'}}>
              <div style={{fontSize:'2rem', marginBottom:8}}>{a.icon}</div>
              <h3>{a.label}</h3>
              <p style={{color:'#666', marginTop:8, fontSize:'0.85rem'}}>{a.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {recentIssues.length > 0 && (
        <div className="card" style={{marginTop: 20}}>
          <h3 style={{marginBottom: 16}}>Recent Issued Books</h3>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Book</th><th>Member</th><th>Issue Date</th><th>Due Date</th><th>Status</th></tr></thead>
              <tbody>
                {recentIssues.map(issue => (
                  <tr key={issue._id}>
                    <td>{issue.book?.title}</td>
                    <td>{issue.member?.name}<br/><small style={{color:'#666'}}>{issue.member?.membershipId}</small></td>
                    <td>{new Date(issue.issueDate).toLocaleDateString()}</td>
                    <td>{new Date(issue.dueDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge ${issue.status === 'returned' ? 'badge-success' : issue.status === 'overdue' ? 'badge-danger' : 'badge-info'}`}>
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
    </div>
  );
}
