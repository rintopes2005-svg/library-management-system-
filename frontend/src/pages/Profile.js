import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { updateMember } from '../utils/api';

export default function Profile() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', address: user.address || '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await updateMember(user._id, form);
      login({ ...user, ...data });
      toast.success('Profile updated!');
    } catch { toast.error('Error updating profile'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{maxWidth:500, margin:'0 auto'}}>
      <h1 style={{marginBottom:24, color:'#1a1a2e'}}>👤 My Profile</h1>

      <div className="card" style={{marginBottom:20}}>
        <p><strong>Membership ID:</strong> <code style={{background:'#f0f0f0',padding:'2px 8px',borderRadius:4}}>{user.membershipId}</code></p>
        <p style={{marginTop:8}}><strong>Email:</strong> {user.email}</p>
        <p style={{marginTop:8}}><strong>Role:</strong> <span className="badge badge-info">{user.role}</span></p>
      </div>

      <div className="card">
        <h3 style={{marginBottom:20}}>Update Profile</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label>Full Name</label><input value={form.name} onChange={e => setForm({...form,name:e.target.value})} required /></div>
          <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e => setForm({...form,phone:e.target.value})} /></div>
          <div className="form-group"><label>Address</label><input value={form.address} onChange={e => setForm({...form,address:e.target.value})} /></div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Update Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
