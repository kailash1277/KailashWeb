import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSkeleton from './LoadingSkeleton';
import ErrorState from './ErrorState';

export default function ProtectedRoute({ children, allowedRole }) {
  const { user, token, loading, isAuthenticated, authConnectionError, refreshSession } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-12 space-y-4">
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  if (authConnectionError && token && !isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto p-8 sm:p-12">
        <ErrorState
          title="Backend Connection Unavailable"
          message={authConnectionError}
          onRetry={refreshSession}
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    const redirectUrl = allowedRole === 'HOSPITAL'
      ? '/login/hospital'
      : allowedRole === 'ADMIN'
      ? '/admin/login'
      : '/login/donor';
    return <Navigate to={redirectUrl} state={{ from: location }} replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    // Redirect to their own dashboard
    if (user.role === 'DONOR') return <Navigate to="/donor/dashboard" replace />;
    if (user.role === 'HOSPITAL') return <Navigate to="/hospital/dashboard" replace />;
    if (user.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}
