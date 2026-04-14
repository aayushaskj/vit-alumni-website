import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile as updateAuthProfile,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  isFirebaseConfigured,
  COLLECTIONS,
  type AlumniProfile,
} from '../lib/firebase';

interface AuthError {
  code?: string;
  message: string;
}

interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  user: AlumniProfile | null;
  loading: boolean;
  signUpWithEmail: (args: {
    fullName: string;
    email: string;
    password: string;
  }) => Promise<{ error: AuthError | null }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signInWithGoogle: () => Promise<{ error: AuthError | null }>;
  sendPasswordReset: (email: string) => Promise<{ error: AuthError | null }>;
  resendVerification: () => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  updateUserProfile: (profileData: Partial<AlumniProfile>) => Promise<{ error: AuthError | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

// Map Firebase error codes to friendly messages
const friendlyError = (err: unknown): AuthError => {
  const e = err as { code?: string; message?: string };
  const code = e?.code || '';
  const map: Record<string, string> = {
    'auth/invalid-email': 'That email address looks invalid.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/user-not-found': 'No account found for that email.',
    'auth/wrong-password': 'Incorrect password. Try again or reset it.',
    'auth/invalid-credential': 'Incorrect email or password.',
    'auth/email-already-in-use': 'An account with this email already exists. Try signing in.',
    'auth/weak-password': 'Password is too weak. Use at least 6 characters.',
    'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
    'auth/popup-blocked': 'Popup was blocked. Please enable popups and try again.',
    'auth/network-request-failed': 'Network error. Check your connection and try again.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  };
  return { code, message: map[code] || e?.message || 'Something went wrong. Please try again.' };
};

const loadOrCreateProfile = async (firebaseUser: FirebaseUser): Promise<AlumniProfile> => {
  const ref = doc(db, COLLECTIONS.ALUMNI, firebaseUser.uid);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    return { ...(snap.data() as AlumniProfile), uid: firebaseUser.uid };
  }

  // First-time sign-in: create a minimal profile document
  const provider =
    firebaseUser.providerData[0]?.providerId === 'google.com' ? 'google' : 'email';

  const newProfile: AlumniProfile = {
    uid: firebaseUser.uid,
    email: firebaseUser.email || '',
    fullName: firebaseUser.displayName || (firebaseUser.email?.split('@')[0] ?? 'Alumni'),
    authProvider: provider,
    photoURL: firebaseUser.photoURL || '',
    onboardingCompleted: false,
    isVerified: true, // auto-verify per product decision
  };

  await setDoc(ref, {
    ...newProfile,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return newProfile;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<AlumniProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const profile = await loadOrCreateProfile(fbUser);
          setUser(profile);
        } catch (err) {
          console.error('[auth] Failed to load profile:', err);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const signUpWithEmail: AuthContextType['signUpWithEmail'] = async ({
    fullName,
    email,
    password,
  }) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (fullName) {
        await updateAuthProfile(cred.user, { displayName: fullName });
      }
      // Create profile doc with the name
      const ref = doc(db, COLLECTIONS.ALUMNI, cred.user.uid);
      await setDoc(ref, {
        uid: cred.user.uid,
        email: cred.user.email,
        fullName: fullName || cred.user.email?.split('@')[0] || 'Alumni',
        authProvider: 'email',
        photoURL: '',
        onboardingCompleted: false,
        isVerified: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      // Send email verification (non-blocking on failure)
      try {
        await sendEmailVerification(cred.user);
      } catch (e) {
        console.warn('[auth] Could not send verification email:', e);
      }
      return { error: null };
    } catch (err) {
      return { error: friendlyError(err) };
    }
  };

  const signInWithEmail: AuthContextType['signInWithEmail'] = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { error: null };
    } catch (err) {
      return { error: friendlyError(err) };
    }
  };

  const signInWithGoogle: AuthContextType['signInWithGoogle'] = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      return { error: null };
    } catch (err) {
      return { error: friendlyError(err) };
    }
  };

  const sendPasswordReset: AuthContextType['sendPasswordReset'] = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { error: null };
    } catch (err) {
      return { error: friendlyError(err) };
    }
  };

  const resendVerification: AuthContextType['resendVerification'] = async () => {
    try {
      if (!auth.currentUser) {
        return { error: { message: 'You need to be signed in to resend verification.' } };
      }
      await sendEmailVerification(auth.currentUser);
      return { error: null };
    } catch (err) {
      return { error: friendlyError(err) };
    }
  };

  const signOut: AuthContextType['signOut'] = async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
      setFirebaseUser(null);
    } catch (err) {
      console.error('[auth] Sign out failed:', err);
    }
  };

  const updateUserProfile: AuthContextType['updateUserProfile'] = async (profileData) => {
    try {
      if (!firebaseUser || !user) {
        return { error: { message: 'You must be signed in to update your profile.' } };
      }
      const ref = doc(db, COLLECTIONS.ALUMNI, firebaseUser.uid);
      await updateDoc(ref, {
        ...profileData,
        updatedAt: serverTimestamp(),
      });
      setUser({ ...user, ...profileData });
      return { error: null };
    } catch (err) {
      return { error: friendlyError(err) };
    }
  };

  const refreshProfile: AuthContextType['refreshProfile'] = async () => {
    if (!firebaseUser) return;
    try {
      const ref = doc(db, COLLECTIONS.ALUMNI, firebaseUser.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setUser({ ...(snap.data() as AlumniProfile), uid: firebaseUser.uid });
      }
    } catch (err) {
      console.error('[auth] refreshProfile failed:', err);
    }
  };

  const value: AuthContextType = {
    firebaseUser,
    user,
    loading,
    signUpWithEmail,
    signInWithEmail,
    signInWithGoogle,
    sendPasswordReset,
    resendVerification,
    signOut,
    updateUserProfile,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
