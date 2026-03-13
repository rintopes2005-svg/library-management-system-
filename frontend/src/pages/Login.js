import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { login as loginAPI, seedLibrarian } from '../utils/api';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await loginAPI(form);
      login(data);
      toast.success(`Welcome back, ${data.name}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  const handleSeed = async () => {
    try {
      const { data } = await seedLibrarian();
      toast.success(data.message + ' — Email: librarian@library.com / Pass: librarian123');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Welcome Back 📚</h2>
        <p>Sign in to your library account</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="your@email.com" value={form.email}
              onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm({...form, password: e.target.value})} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{width:'100%'}} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p style={{textAlign:'center', marginTop: 16, color: '#666'}}>
          Don't have an account? <Link to="/register" style={{color:'#e94560'}}>Register</Link>
        </p>
        <hr style={{margin: '20px 0', borderColor: '#eee'}} />
        <button onClick={handleSeed} className="btn btn-secondary" style={{width:'100%', fontSize:'0.8rem'}}>
          🔧 Create Librarian Account (First Time Setup)
        </button>
      </div>
    </div>
  );
}
