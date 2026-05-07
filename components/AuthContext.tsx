'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth as useClerkAuth, useUser } from '@clerk/nextjs';
import { useApi } from '@/lib/api';

export interface UserProfile {
  id: string;
  clerkUserId: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  countryCode?: string;
  campus?: string;
  batchYear?: number;
  department?: string;
  degree?: string;
  currentCompany?: string;
  currentPosition?: string;
  city?: string;
  state?: string;
  country?: string;
  bio?: string;
  profileImageUrl?: string;
  resumeUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  isVerified: boolean;
  isOpenToMentor: boolean;
  isOpenToReferrals: boolean;
  isProfilePublic: boolean;
  profileCompletionPct: number;

  photo?: string;
  classOf?: number;
  linkedin?: string;
  resume?: string;
  aboutMe?: string;
  skills?: string[];
  workExperience?: Array<{ company: string; yearsWorked: string; aboutWork: string }>;
  education?: Array<{ college: string; degree: string; startYear: string; endYear: string }>;
  profileCompleted?: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isSignedIn: boolean;
  refreshProfile: () => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthContext must be used within AuthProvider');
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user: clerkUser, isLoaded: clerkLoaded, isSignedIn } = useUser();
  const { apiFetch } = useApi();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    if (!isSignedIn) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await apiFetch<UserProfile>('/api/profile/me');
      setUser(profile);
    } catch (err) {
      console.error('Failed to load profile:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [isSignedIn, apiFetch]);

  useEffect(() => {
    if (!clerkLoaded) return;
    refreshProfile();
  }, [clerkLoaded, isSignedIn, refreshProfile]);

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    try {
      const updated = await apiFetch<UserProfile>('/api/profile/me', {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
      setUser(updated);
      return { error: null };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update profile';
      return { error: msg };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: loading || !clerkLoaded,
        isSignedIn: !!isSignedIn,
        refreshProfile,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
