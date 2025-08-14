import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  countryCode?: string;
  campus?: string;
  photo?: string;
  city?: string;
  classOf?: number;
  department?: string;
  currentCompany?: string;
  currentPosition?: string;
  linkedin?: string;
  aboutMe?: string;
  skills?: string[];
  resume?: string;
  workExperience?: Array<{
    company: string;
    yearsWorked: string;
    aboutWork: string;
  }>;
  education?: Array<{
    college: string;
    degree: string;
    startYear: string;
    endYear: string;
  }>;
  profileCompleted?: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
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
  updateUserProfile: (profileData: Partial<UserProfile>) => Promise<{ error: any }>;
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
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if Supabase is properly configured
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      console.error('Supabase configuration missing. Please check your .env file.');
      setLoading(false);
      return;
    }
    
    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Error getting session:', error);
          setLoading(false);
          return;
        }

        if (session?.user) {
          await loadUserProfile(session.user);
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.error('Error in getInitialSession:', error);
        if (error instanceof Error && error.message.includes('Failed to fetch')) {
          console.error('Network error: Please check your Supabase configuration and internet connection.');
        }
        setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event, session?.user?.email);
      
      if (session?.user) {
        await loadUserProfile(session.user);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (authUser: User) => {
    try {
      console.log('Loading profile for user:', authUser.email);
      
      // Try to get existing profile
      const { data: profileData, error } = await supabase
        .from('alumni_profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading profile:', error);
        // Create basic profile from auth user
        const basicProfile: UserProfile = {
          id: authUser.id,
          email: authUser.email!,
          fullName: authUser.user_metadata?.full_name || authUser.email!.split('@')[0],
          profileCompleted: false,
        };
        setUser(basicProfile);
        setLoading(false);
        return;
      }

      if (profileData) {
        // Map database profile to UserProfile
        const userProfile: UserProfile = {
          id: profileData.id,
          email: profileData.email,
          fullName: profileData.full_name,
          phoneNumber: profileData.phone_number || '',
          countryCode: profileData.country_code || '+91',
          campus: profileData.campus || '',
          photo: profileData.profile_image_url || '',
          city: profileData.location || '',
          classOf: profileData.batch_year || undefined,
          department: profileData.department || '',
          currentCompany: profileData.current_company || '',
          currentPosition: profileData.current_position || '',
          linkedin: profileData.linkedin_url || '',
          aboutMe: profileData.bio || '',
          skills: [],
          resume: '',
          workExperience: [],
          education: [],
          profileCompleted: profileData.is_verified || false,
        };
        
        console.log('Profile loaded successfully:', userProfile.email);
        setUser(userProfile);
      } else {
        // No profile found, create basic one
        const basicProfile: UserProfile = {
          id: authUser.id,
          email: authUser.email!,
          fullName: authUser.user_metadata?.full_name || authUser.email!.split('@')[0],
          profileCompleted: false,
        };
        setUser(basicProfile);
      }
    } catch (error) {
      console.error('Error in loadUserProfile:', error);
      // Fallback to basic profile
      const basicProfile: UserProfile = {
        id: authUser.id,
        email: authUser.email!,
        fullName: authUser.user_metadata?.full_name || authUser.email!.split('@')[0],
        profileCompleted: false,
      };
      setUser(basicProfile);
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
      console.log('Signing up user:', userData.email);
      
      // Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            full_name: userData.fullName,
          }
        }
      });

      if (authError) {
        console.error('Auth signup error:', authError);
        throw authError;
      }

      if (authData.user) {
        console.log('User created, creating profile...');
        
        // Create profile in alumni_profiles table
        const { error: profileError } = await supabase
          .from('alumni_profiles')
          .insert({
            id: authData.user.id,
            full_name: userData.fullName,
            email: userData.email,
            phone_number: userData.phoneNumber,
            country_code: userData.countryCode,
            campus: userData.campus,
            is_verified: false,
          });

        if (profileError) {
          console.error('Profile creation error:', profileError);
          // Don't throw error here as auth was successful
        } else {
          console.log('Profile created successfully');
        }
      }

      return { error: null };
    } catch (error: any) {
      console.error('Sign up error:', error);
      return { 
        error: { 
          message: error.message || 'Failed to create account. Please try again.' 
        } 
      };
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      console.log('Signing in user:', email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Sign in error:', error);
        throw error;
      }

      console.log('Sign in successful:', data.user?.email);
      return { error: null };
    } catch (error: any) {
      console.error('Sign in error:', error);
      let errorMessage = 'Failed to sign in. Please try again.';
      
      if (error.message?.includes('Invalid login credentials')) {
        errorMessage = 'Invalid email or password. Please check your credentials.';
      } else if (error.message?.includes('Email not confirmed')) {
        errorMessage = 'Please check your email and click the confirmation link.';
      } else if (error.message?.includes('Too many requests')) {
        errorMessage = 'Too many failed attempts. Please try again later.';
      }
      
      return { error: { message: errorMessage } };
    } finally {
      setLoading(false);
    }
  };

  const updateUserProfile = async (profileData: Partial<UserProfile>) => {
    try {
      if (!user) {
        return { error: { message: 'You must be logged in to update your profile.' } };
      }

      console.log('Updating profile for user:', user.email);

      // Map UserProfile fields to database schema
      const supabaseData: any = {};
      
      if (profileData.fullName !== undefined) supabaseData.full_name = profileData.fullName;
      if (profileData.phoneNumber !== undefined) supabaseData.phone_number = profileData.phoneNumber;
      if (profileData.countryCode !== undefined) supabaseData.country_code = profileData.countryCode;
      if (profileData.campus !== undefined) supabaseData.campus = profileData.campus;
      if (profileData.photo !== undefined) supabaseData.profile_image_url = profileData.photo;
      if (profileData.city !== undefined) supabaseData.location = profileData.city;
      if (profileData.classOf !== undefined) supabaseData.batch_year = profileData.classOf;
      if (profileData.department !== undefined) supabaseData.department = profileData.department;
      if (profileData.currentCompany !== undefined) supabaseData.current_company = profileData.currentCompany;
      if (profileData.currentPosition !== undefined) supabaseData.current_position = profileData.currentPosition;
      if (profileData.linkedin !== undefined) supabaseData.linkedin_url = profileData.linkedin;
      if (profileData.aboutMe !== undefined) supabaseData.bio = profileData.aboutMe;
      if (profileData.profileCompleted !== undefined) supabaseData.is_verified = profileData.profileCompleted;

      // Update or insert profile
      const { error } = await supabase
        .from('alumni_profiles')
        .upsert({
          id: user.id,
          email: user.email,
          full_name: user.fullName,
          ...supabaseData
        });

      if (error) {
        console.error('Profile update error:', error);
        throw error;
      }

      // Update local user state
      setUser(prev => prev ? { ...prev, ...profileData } : null);
      console.log('Profile updated successfully');

      return { error: null };
    } catch (error: any) {
      console.error('Profile update error:', error);
      return { 
        error: { 
          message: error.message || 'Failed to update profile. Please try again.' 
        } 
      };
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      console.log('Signing out user');
      
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      setUser(null);
      console.log('Sign out successful');
      window.location.href = '/';
    } catch (error) {
      console.error('Sign out error:', error);
      alert("Logout failed: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    updateUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};