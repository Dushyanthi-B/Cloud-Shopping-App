import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const PrivateRoute = ({ children }) => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    // Redirect to login if not authenticated
    return <Navigate to="/login" replace />;
  }

  // Check if email is verified
  if (!currentUser.emailVerified) {
    // Redirect to login with message about verification
    return <Navigate to="/login" state={{ message: 'Please verify your email before accessing this page.' }} replace />;
  }

  return children;
};

export default PrivateRoute;
