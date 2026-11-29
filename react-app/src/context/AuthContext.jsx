// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';

const AUTH_USER_KEY = 'bookloop_auth_user';
const USERS_REGISTRY_KEY = 'bookloop_registered_users';

// Pre-seeded demo student accounts
const defaultDemoUsers = [
  {
    id: 'usr-1',
    name: 'Aman Sharma',
    email: 'student@college.edu',
    password: 'password123',
    university: 'PES University',
    department: 'CSE Department',
    semester: 'Sem 6',
    college: 'PES University, CSE Dept, Sem 6',
    studentId: '2023CS0412',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: 'usr-2',
    name: 'Priya Patel',
    email: 'priya@college.edu',
    password: 'password123',
    university: 'PES University',
    department: 'Dept of Electronics',
    semester: 'Sem 4',
    college: 'Dept of Electronics, Sem 4',
    studentId: '2024EC0188',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150'
  }
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { showToast } = useToast();

  // 1. Initialized registered users
  const [registeredUsers, setRegisteredUsers] = useState(() => {
    try {
      const saved = localStorage.getItem(USERS_REGISTRY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error reading registered users from localStorage:', e);
    }
    return defaultDemoUsers;
  });

  // Save registered users list
  useEffect(() => {
    try {
      localStorage.setItem(USERS_REGISTRY_KEY, JSON.stringify(registeredUsers));
    } catch (e) {
      console.error('Error saving registered users to localStorage:', e);
    }
  }, [registeredUsers]);

  // 2. Active session state
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem(AUTH_USER_KEY);
      if (savedUser) {
        if (savedUser === 'null') return null;
        return JSON.parse(savedUser);
      }
    } catch (e) {
      console.error('Error reading auth session from localStorage:', e);
    }
    // Default to Aman Sharma logged in for smooth demo experience
    return defaultDemoUsers[0];
  });

  // Persist session to localStorage
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.setItem(AUTH_USER_KEY, 'null');
      }
    } catch (e) {
      console.error('Error updating auth session in localStorage:', e);
    }
  }, [currentUser]);

  // Login handler
  const login = (email, password) => {
    const trimmedEmail = email.trim().toLowerCase();
    const user = registeredUsers.find(
      (u) => u.email.toLowerCase() === trimmedEmail && u.password === password
    );

    if (user) {
      // Don't keep raw password in active user state
      const { password: _, ...safeUser } = user;
      setCurrentUser(safeUser);
      showToast(`Welcome back, ${safeUser.name}!`, 'success');
      return { success: true };
    } else {
      showToast('Invalid email or password. Please check your credentials.', 'error');
      return { success: false, error: 'Invalid email or password.' };
    }
  };

  // Register handler
  const register = ({ name, email, password, college = '', university = '', department = '', semester = '', studentId = '' }) => {
    const trimmedEmail = email.trim().toLowerCase();
    const existing = registeredUsers.find((u) => u.email.toLowerCase() === trimmedEmail);

    if (existing) {
      showToast('An account with this campus email already exists.', 'error');
      return { success: false, error: 'Email already registered.' };
    }

    const trimmedCollege = college.trim();
    const trimmedUniversity = university.trim() || (trimmedCollege.includes('University') ? trimmedCollege : '');
    const trimmedDept = department.trim();
    const trimmedSem = semester.trim();
    const generatedOrGivenStudentId = studentId.trim() || `2026ST${Math.floor(1000 + Math.random() * 9000)}`;

    const newUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: trimmedEmail,
      password: password,
      university: trimmedUniversity,
      department: trimmedDept,
      semester: trimmedSem,
      college: trimmedCollege || [trimmedDept, trimmedSem, trimmedUniversity].filter(Boolean).join(', ') || 'Campus Student',
      studentId: generatedOrGivenStudentId,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'
    };

    setRegisteredUsers((prev) => [...prev, newUser]);

    // Automatically sign in the registered student
    const { password: _, ...safeUser } = newUser;
    setCurrentUser(safeUser);
    showToast(`Account created! Welcome to BookLoop, ${safeUser.name}!`, 'success');
    return { success: true };
  };

  // Logout handler
  const logout = () => {
    setCurrentUser(null);
    localStorage.setItem(AUTH_USER_KEY, 'null');
    showToast('You have been logged out safely.', 'info');
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        login,
        register,
        logout,
        registeredUsers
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
