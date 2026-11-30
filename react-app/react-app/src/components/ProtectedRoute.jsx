// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-6">
        <Loader2 className="w-10 h-10 text-[#0F382C] animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect unauthenticated student to /login, remembering where they wanted to go
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
