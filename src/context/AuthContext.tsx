import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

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
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Get additional user data from Firestore
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setUser({
              id: firebaseUser.uid,
              email: firebaseUser.email!,
              fullName: userData.fullName || firebaseUser.displayName || '',
              phoneNumber: userData.phoneNumber || '',
              countryCode: userData.countryCode || '+91',
              campus: userData.campus || '',
              photo: userData.photo || '',
              city: userData.city || '',
              classOf: userData.classOf || null,
              department: userData.department || '',
              currentCompany: userData.currentCompany || '',
              currentPosition: userData.currentPosition || '',
              linkedin: userData.linkedin || '',
              aboutMe: userData.aboutMe || '',
              skills: userData.skills || [],
              resume: userData.resume || '',
              workExperience: userData.workExperience || [],
              education: userData.education || [],
              profileCompleted: userData.profileCompleted || false,
            });
          } else {
            // If document doesn't exist, create it with basic info
            const initialUserData = {
              id: firebaseUser.uid,
              email: firebaseUser.email!,
              fullName: firebaseUser.displayName || '',
              phoneNumber: '',
              countryCode: '+91',
              campus: '',
              photo: '',
              city: '',
              classOf: null,
              department: '',
              currentCompany: '',
              currentPosition: '',
              linkedin: '',
              aboutMe: '',
              skills: [],
              resume: '',
              workExperience: [],
              education: [],
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              profileCompleted: false,
            };
            
            // Create the document
            await setDoc(doc(db, 'users', firebaseUser.uid), initialUserData);
            
            // Set user state
            setUser(initialUserData);
          }
        } catch (error) {
          console.error('Error fetching/creating user document:', error);
          // Fallback to basic Firebase user data
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email!,
            fullName: firebaseUser.displayName || '',
            phoneNumber: '',
            countryCode: '+91',
            campus: '',
            photo: '',
            city: '',
            classOf: null,
            department: '',
            currentCompany: '',
            currentPosition: '',
            linkedin: '',
            aboutMe: '',
            skills: [],
            resume: '',
            workExperience: [],
            education: [],
            profileCompleted: false,
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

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
      
      // Create user with Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        userData.email, 
        userData.password
      );
      
      // Update the user's display name
      await updateProfile(userCredential.user, {
        displayName: userData.fullName
      });

      // Create initial user document in Firestore immediately
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        id: userCredential.user.uid,
        email: userData.email,
        fullName: userData.fullName,
        phoneNumber: userData.phoneNumber,
        countryCode: userData.countryCode,
        campus: userData.campus,
        photo: '',
        city: '',
        classOf: null,
        department: '',
        currentCompany: '',
        currentPosition: '',
        linkedin: '',
        aboutMe: '',
        skills: [],
        resume: '',
        workExperience: [],
        education: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        profileCompleted: false,
      });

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
      console.log('Attempting to sign in with:', email);
      await signInWithEmailAndPassword(auth, email, password);
      console.log('Sign in successful');
      return { error: null };
    } catch (error: any) {
      console.error('Sign in error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      let errorMessage = 'Failed to sign in. Please try again.';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email address.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password.';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = 'Invalid email or password. Please check your credentials.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed attempts. Please try again later.';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (error.code === 'auth/unauthorized-domain') {
        errorMessage = 'This domain is not authorized for Firebase authentication. Please contact support.';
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

      // Update Firestore document
      await updateDoc(doc(db, 'users', user.id), {
        ...profileData,
        updatedAt: new Date().toISOString(),
      });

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
      await firebaseSignOut(auth);
      // Clear user state immediately
      setUser(null);
      // Show success message and reload
      alert("You've been logged out!");
      window.location.reload();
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