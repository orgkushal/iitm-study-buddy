import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRole }) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

  if (!token) {
    // Not logged in, redirect to login page
    return <Navigate to="/" replace />;
  }

  if (allowedRole && userRole !== allowedRole) {
    // Wrong role, redirect to appropriate dashboard
    return <Navigate to={userRole === 'student' ? '/home' : '/Coursemanagement'} replace />;
  }

  return children;
};

export default ProtectedRoute; 