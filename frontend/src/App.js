import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import MemberDashboard from './pages/MemberDashboard';
import LibrarianDashboard from './pages/LibrarianDashboard';
import Books from './pages/Books';
import ManageBooks from './pages/ManageBooks';
import ManageMembers from './pages/ManageMembers';
import IssueBook from './pages/IssueBook';
import MyBorrowedBooks from './pages/MyBorrowedBooks';
import ViewFines from './pages/ViewFines';
import Profile from './pages/Profile';

const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();
  return (
    <>
      <Navbar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/books" element={<Books />} />
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />

          {/* Member Routes */}
          <Route path="/dashboard" element={<ProtectedRoute role="member"><MemberDashboard /></ProtectedRoute>} />
          <Route path="/my-books" element={<ProtectedRoute role="member"><MyBorrowedBooks /></ProtectedRoute>} />
          <Route path="/my-fines" element={<ProtectedRoute role="member"><ViewFines /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* Librarian Routes */}
          <Route path="/librarian" element={<ProtectedRoute role="librarian"><LibrarianDashboard /></ProtectedRoute>} />
          <Route path="/manage-books" element={<ProtectedRoute role="librarian"><ManageBooks /></ProtectedRoute>} />
          <Route path="/manage-members" element={<ProtectedRoute role="librarian"><ManageMembers /></ProtectedRoute>} />
          <Route path="/issue-book" element={<ProtectedRoute role="librarian"><IssueBook /></ProtectedRoute>} />
          <Route path="/view-fines" element={<ProtectedRoute role="librarian"><ViewFines /></ProtectedRoute>} />
        </Routes>
      </div>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
