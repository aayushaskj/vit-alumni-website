// =====================================================================
// AuthContext — wraps Clerk auth + our backend's alumni profile.
// =====================================================================
// Clerk handles sign-in/sign-up/session.
// Our backend (/api/profile/me) returns the matching alumni_profiles row.
// =====================================================================

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useUser, useAuth as useClerkAuth } from '@clerk/clerk-react';
import { useApi } from '../lib/api';

export interface UserProfile {
  id: string;                          // alumni_profiles.id (UUID)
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

  // Legacy aliases — kept temporarily so older page components still
  // compile during the backend migration. Will be cleaned up.
  photo?: string;          // = profileImageUrl
  classOf?: number;        // = batchYear
  linkedin?: string;       // = linkedinUrl
  resume?: string;         // = resumeUrl
  aboutMe?: string;        // = bio
  skills?: string[];
  workExperience?: Array<{ company: string; yearsWorked: string; aboutWork: string }>;
  education?: Array<{ college: string; degree: string; startYear: string; endYear: string }>;
  profileCompleted?: boolean; // = isVerified
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isSignedIn: boolean;
  refreshProfile: () => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user: clerkUser, isLoaded: clerkLoaded, isSignedIn } = useUser();
  const { signOut: clerkSignOut } = useClerkAuth();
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

  const signOut = async () => {
    await clerkSignOut();
    setUser(null);
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: loading || !clerkLoaded,
        isSignedIn: !!isSignedIn,
        refreshProfile,
        updateUserProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
