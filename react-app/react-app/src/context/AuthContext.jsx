// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useToast } from './ToastContext';
import { authAPI } from '../api/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { showToast } = useToast();

  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Restore authenticated session on app mount via GET /api/auth/me
  const checkAuth = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await authAPI.getMe();
      if (res && res.user) {
        const user = {
          ...res.user,
          id: res.user._id || res.user.id,
          _id: res.user._id || res.user.id,
          college: res.user.university || res.user.department || 'Campus Student',
        };
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
      }
    } catch {
      // 401 or network error - session not active
      setCurrentUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await authAPI.login({ email, password });
      if (res && res.user) {
        const user = {
          ...res.user,
          id: res.user._id || res.user.id,
          _id: res.user._id || res.user.id,
          college: res.user.university || res.user.department || 'Campus Student',
        };
        setCurrentUser(user);
        showToast(`Welcome back, ${user.name}!`, 'success');
        return { success: true, user };
      }
      return { success: false, error: res?.message || 'Login failed' };
    } catch (err) {
      showToast(err.message || 'Invalid email or password.', 'error');
      return { success: false, error: err.message };
    }
  };

  // Register handler
  const register = async ({
    name,
    email,
    password,
    college = '',
    university = '',
    department = '',
    semester = '',
    studentId = '',
  }) => {
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        university: university.trim() || college.trim(),
        department: department.trim(),
        semester: semester.trim(),
        studentId: studentId.trim(),
      };

      const res = await authAPI.register(payload);
      if (res && res.user) {
        const user = {
          ...res.user,
          id: res.user._id || res.user.id,
          _id: res.user._id || res.user.id,
          college: res.user.university || res.user.department || 'Campus Student',
        };
        setCurrentUser(user);
        showToast(`Account created! Welcome to BookLoop, ${user.name}!`, 'success');
        return { success: true, user };
      }
      return { success: false, error: res?.message || 'Registration failed' };
    } catch (err) {
      showToast(err.message || 'Registration failed. Please check inputs.', 'error');
      return { success: false, error: err.message };
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.warn('Backend logout error:', err);
    } finally {
      setCurrentUser(null);
      showToast('You have been logged out safely.', 'info');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        isAuthenticated: !!currentUser,
        authLoading,
        checkAuth,
        login,
        register,
        logout,
        registeredUsers: [],
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
