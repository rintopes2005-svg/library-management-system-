import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getFines, payFine } from '../utils/api';

export default function ViewFines() {
  const { user } = useAuth();
  const [fines, setFines] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    const { data } = await getFines();
    setFines(data);
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const handlePay = async (id) => {
    try { await payFine(id); toast.success('Fine marked as paid!'); fetch(); }
    catch { toast.error('Error updating fine'); }
  };

  const filtered = filter === 'all' ? fines : filter === 'paid' ? fines.filter(f => f.paid) : fines.filter(f => !f.paid);
  const totalPending = fines.filter(f => !f.paid).reduce((s, f) => s + f.amount, 0);
  const totalCollected = fines.filter(f => f.paid).reduce((s, f) => s + f.amount, 0);

  return (
    <div>
      <div className="page-header">
        <h1>💰 {user.role === 'librarian' ? 'Manage Fines' : 'My Fines'}</h1>
      </div>

      <div className="stats-grid" style={{marginBottom:20}}>
        <div className="stat-card" style={{borderColor:'#ffc107'}}>
          <h3 style={{color:'#856404'}}>₹{totalPending}</h3>
          <p>Pending Fines</p>
        </div>
        <div className="stat-card" style={{borderColor:'#28a745'}}>
          <h3 style={{color:'#28a745'}}>₹{totalCollected}</h3>
          <p>Collected Fines</p>
        </div>
        <div className="stat-card">
          <h3>{fines.length}</h3>
          <p>Total Fine Records</p>
        </div>
      </div>

      <div className="search-bar">
        {['all','unpaid','paid'].map(s => (
          <button key={s} className={`btn ${filter === s ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(s)} style={{flex:'none'}}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <div className="loading">Loading...</div> :
        filtered.length === 0 ? <div className="card" style={{textAlign:'center',color:'#666'}}>No fines found. 🎉</div> :
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Book</th>
                  {user.role === 'librarian' && <th>Member</th>}
                  <th>Days Late</th>
                  <th>Fine Amount</th>
                  <th>Date Incurred</th>
                  <th>Status</th>
                  {user.role === 'librarian' && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map(fine => (
                  <tr key={fine._id}>
                    <td>{fine.issue?.book?.title || 'N/A'}<br/><small style={{color:'#666'}}>{fine.issue?.book?.author}</small></td>
                    {user.role === 'librarian' && (
                      <td>{fine.member?.name}<br/><small style={{color:'#666'}}>{fine.member?.membershipId}</small></td>
                    )}
                    <td>{fine.daysLate} days</td>
                    <td style={{fontWeight:'bold', color: fine.paid ? '#28a745' : '#dc3545'}}>₹{fine.amount}</td>
                    <td>{new Date(fine.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge ${fine.paid ? 'badge-success' : 'badge-warning'}`}>
                        {fine.paid ? `Paid on ${new Date(fine.paidDate).toLocaleDateString()}` : 'Pending'}
                      </span>
                    </td>
                    {user.role === 'librarian' && (
                      <td>
                        {!fine.paid && (
                          <button className="btn btn-success btn-sm" onClick={() => handlePay(fine._id)}>
                            Mark Paid
                          </button>
                        )}
                      </td>
                    )}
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
