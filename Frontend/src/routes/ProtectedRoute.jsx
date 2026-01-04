import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';  // Import from hooks folder

const ProtectedRoute = ({ children }) => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    // User not logged in, redirect to auth page
    return <Navigate to="/auth" />;
  }

  return children;
};

export default ProtectedRoute;