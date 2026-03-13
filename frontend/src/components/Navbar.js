import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">📚 <span>Digital</span>Library</Link>
      <div className="navbar-links">
        <Link to="/books" className={isActive('/books')}>Browse Books</Link>

        {!user && <>
          <Link to="/login" className={isActive('/login')}>Login</Link>
          <Link to="/register" className={isActive('/register')}>Register</Link>
        </>}

        {user?.role === 'member' && <>
          <Link to="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
          <Link to="/my-books" className={isActive('/my-books')}>My Books</Link>
          <Link to="/my-fines" className={isActive('/my-fines')}>My Fines</Link>
          <Link to="/profile" className={isActive('/profile')}>Profile</Link>
        </>}

        {user?.role === 'librarian' && <>
          <Link to="/librarian" className={isActive('/librarian')}>Dashboard</Link>
          <Link to="/manage-books" className={isActive('/manage-books')}>Books</Link>
          <Link to="/manage-members" className={isActive('/manage-members')}>Members</Link>
          <Link to="/issue-book" className={isActive('/issue-book')}>Issue Book</Link>
          <Link to="/view-fines" className={isActive('/view-fines')}>Fines</Link>
        </>}

        {user && <button className="btn-logout" onClick={logout}>Logout ({user.name.split(' ')[0]})</button>}
      </div>
    </nav>
  );
}
