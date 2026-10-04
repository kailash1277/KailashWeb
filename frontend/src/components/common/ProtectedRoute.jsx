import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSkeleton from './LoadingSkeleton';

export default function ProtectedRoute({ children, allowedRole }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-12 space-y-4">
        <LoadingSkeleton count={3} />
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
