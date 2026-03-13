import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getMembers, deleteMember } from '../utils/api';

export default function ManageMembers() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');

  const fetch = async () => {
    const { data } = await getMembers();
    setMembers(data);
  };

  useEffect(() => { fetch(); }, []);

  const filtered = members.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.email.toLowerCase().includes(search.toLowerCase()) ||
    (m.membershipId && m.membershipId.toLowerCase().includes(search.toLowerCase()))
  );

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove member "${name}"?`)) return;
    try { await deleteMember(id); toast.success('Member removed'); fetch(); }
    catch { toast.error('Error removing member'); }
  };

  return (
    <div>
      <div className="page-header">
        <h1>👥 Manage Members</h1>
        <span style={{color:'#666'}}>{members.length} total members</span>
      </div>

      <div className="search-bar">
        <input placeholder="Search by name, email, or membership ID..." value={search}
          onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Membership ID</th><th>Phone</th><th>Status</th><th>Joined</th><th>Action</th></tr>
            </thead>
            <tbody>
              {filtered.map(member => (
                <tr key={member._id}>
                  <td><strong>{member.name}</strong></td>
                  <td>{member.email}</td>
                  <td><code style={{background:'#f0f0f0',padding:'2px 6px',borderRadius:4}}>{member.membershipId}</code></td>
                  <td>{member.phone || '—'}</td>
                  <td><span className={`badge ${member.isActive ? 'badge-success' : 'badge-danger'}`}>{member.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>{new Date(member.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(member._id, member.name)}>Remove</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} style={{textAlign:'center',color:'#666'}}>No members found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
