import React, { createContext, useContext, useEffect, useState } from 'react';
import { hashPassword, verifyPassword, generateToken, verifyToken } from '../utils/auth';

interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  countryCode: string;
  campus: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (userData: {
    fullName: string;
    email: string;
    phoneNumber: string;
    countryCode: string;
    campus: string;
    password: string;
  }) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on app load
    checkExistingSession();
  }, []);

  const checkExistingSession = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (token && verifyToken(token)) {
        const userData = localStorage.getItem('user_data');
        if (userData) {
          setUser(JSON.parse(userData));
        }
      } else {
        // Clear invalid token
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
      }
    } catch (error) {
      console.error('Error checking session:', error);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (userData: {
    fullName: string;
    email: string;
    phoneNumber: string;
    countryCode: string;
    campus: string;
    password: string;
  }) => {
    try {
      setLoading(true);
      
      // Check if user already exists
      const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
      if (existingUsers.find((u: any) => u.email === userData.email)) {
        return { error: { message: 'User with this email already exists' } };
      }

      // Hash password
      const hashedPassword = await hashPassword(userData.password);
      
      // Create user object
      const newUser = {
        id: crypto.randomUUID(),
        email: userData.email,
        fullName: userData.fullName,
        phoneNumber: userData.phoneNumber,
        countryCode: userData.countryCode,
        campus: userData.campus,
        password: hashedPassword,
        createdAt: new Date().toISOString(),
      };

      // Save to localStorage
      existingUsers.push(newUser);
      localStorage.setItem('users', JSON.stringify(existingUsers));

      // Generate session token
      const token = generateToken(newUser.id);
      localStorage.setItem('auth_token', token);
      
      // Set user data (without password)
      const userWithoutPassword = {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        phoneNumber: newUser.phoneNumber,
        countryCode: newUser.countryCode,
        campus: newUser.campus,
      };
      
      localStorage.setItem('user_data', JSON.stringify(userWithoutPassword));
      setUser(userWithoutPassword);

      return { error: null };
    } catch (error) {
      return { error: { message: 'Failed to create account. Please try again.' } };
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      
      // Get users from localStorage
      const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
      const user = existingUsers.find((u: any) => u.email === email);
      
      if (!user) {
        return { error: { message: 'Invalid email or password' } };
      }

      // Verify password
      const isValidPassword = await verifyPassword(password, user.password);
      if (!isValidPassword) {
        return { error: { message: 'Invalid email or password' } };
      }

      // Generate session token
      const token = generateToken(user.id);
      localStorage.setItem('auth_token', token);
      
      // Set user data (without password)
      const userWithoutPassword = {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        countryCode: user.countryCode,
        campus: user.campus,
      };
      
      localStorage.setItem('user_data', JSON.stringify(userWithoutPassword));
      setUser(userWithoutPassword);

      return { error: null };
    } catch (error) {
      return { error: { message: 'Failed to sign in. Please try again.' } };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    setUser(null);
    setLoading(false);
  };

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};