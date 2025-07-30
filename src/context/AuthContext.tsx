import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  countryCode: string;
  campus: string;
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
    startYear: number;
    endYear: number;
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
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUserProfile(session.user);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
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
      setLoading(true);

      // Get user profile from alumni_profiles table
      const { data: profileData, error } = await supabase
        .from('alumni_profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading user profile:', error);
        // Create basic user profile for auth user
        const basicProfile: UserProfile = {
          id: authUser.id,
          email: authUser.email!,
          fullName: authUser.user_metadata?.full_name || '',
          phoneNumber: '',
          countryCode: '+91',
          campus: '',
          profileCompleted: false,
        };
        setUser(basicProfile);
        return;
      }

      if (profileData) {
        // Map Supabase profile to UserProfile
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
        setUser(userProfile);
      } else {
        // No profile found, create basic profile
        const basicProfile: UserProfile = {
          id: authUser.id,
          email: authUser.email!,
          fullName: authUser.user_metadata?.full_name || '',
          phoneNumber: '',
          countryCode: '+91',
          campus: '',
          profileCompleted: false,
        };
        setUser(basicProfile);
      }
    } catch (error) {
      console.error('Error in loadUserProfile:', error);
      // Set basic user profile even on error
      const basicProfile: UserProfile = {
        id: authUser.id,
        email: authUser.email!,
        fullName: authUser.user_metadata?.full_name || '',
        phoneNumber: '',
        countryCode: '+91',
        campus: '',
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

      if (authError) throw authError;

      if (authData.user) {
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
            batch_year: null,
            degree: '',
            department: '',
            current_company: '',
            current_position: '',
            location: '',
            bio: '',
            linkedin_url: '',
            profile_image_url: '',
            is_verified: false,
          });

        if (profileError) {
          console.error('Error creating profile:', profileError);
          // Don't throw error here as auth was successful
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
      
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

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

      // Map UserProfile fields to Supabase schema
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

      // Update Supabase profile
      const { error } = await supabase
        .from('alumni_profiles')
        .update(supabaseData)
        .eq('id', user.id);

      if (error) throw error;

      // Update local user state
      setUser(prev => prev ? { ...prev, ...profileData } : null);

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
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      setUser(null);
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