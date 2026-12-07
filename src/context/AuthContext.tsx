import React, { createContext, useContext, useEffect, useState } from 'react';
import type { UserProfile } from '../types';
import {
  loginUser,
  registerStudent,
  logoutUser,
  subscribeToAuth,
} from '../services/authService';
import { isFirebaseConfigured } from '../services/firebase';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (
    email: string,
    password: string,
    name: string,
    studentId: string,
    phone?: string
  ) => Promise<UserProfile>;
  logout: () => Promise<void>;
  isSecurityStaff: boolean;
  isStudent: boolean;
  isFirebaseConnected: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuth((profile) => {
      setUser(profile);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<UserProfile> => {
    setLoading(true);
    try {
      const profile = await loginUser(email, password);
      setUser(profile);
      return profile;
    } finally {
      setLoading(false);
    }
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    studentId: string,
    phone?: string
  ): Promise<UserProfile> => {
    setLoading(true);
    try {
      const profile = await registerStudent(email, password, name, studentId, phone);
      setUser(profile);
      return profile;
    } finally {
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    await logoutUser();
    setUser(null);
  };

  const isSecurityStaff = user?.role === 'security' || user?.role === 'admin';
  const isStudent = user?.role === 'student';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isSecurityStaff,
        isStudent,
        isFirebaseConnected: isFirebaseConfigured,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
