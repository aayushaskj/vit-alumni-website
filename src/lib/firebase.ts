import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

if (!isFirebaseConfigured) {
  console.warn(
    '[firebase] Missing env vars. Auth and database features will be disabled. ' +
      'See FIREBASE_SETUP.md for setup instructions.'
  );
}

// Initialize exactly once (Vite HMR can re-import this module)
export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
export const storage = getStorage(firebaseApp);

// Persist auth across tabs and reloads
if (isFirebaseConfigured) {
  setPersistence(auth, browserLocalPersistence).catch((err) => {
    console.error('[firebase] Failed to set auth persistence:', err);
  });
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Firestore collection names (single source of truth)
export const COLLECTIONS = {
  ALUMNI: 'alumni_profiles',
  CONVERSATIONS: 'conversations',
  MESSAGES: 'messages',
  MENTORSHIP_SUBSCRIPTIONS: 'mentorship_subscriptions',
  EMAIL_SUBSCRIPTIONS: 'email_subscriptions',
} as const;

// Shared types (matches Firestore document shape)
export interface WorkExperience {
  company: string;
  role?: string;
  yearsWorked: string;
  aboutWork: string;
}

export interface Education {
  college: string;
  degree: string;
  startYear: string;
  endYear: string;
}

export interface AlumniProfile {
  // Identity
  uid: string;
  email: string;
  fullName: string;
  authProvider: 'google' | 'email';
  photoURL?: string;

  // Basics (onboarding step 1)
  phoneNumber?: string;
  countryCode?: string;
  campus?: 'Vellore' | 'Chennai' | 'Bhopal' | 'AP' | 'Bangalore' | 'Mauritius' | '';
  batchYear?: number;
  department?: string;

  // Persona (onboarding step 2)
  city?: string;
  currentCompany?: string;
  currentRole?: string;
  industry?: string;
  giveToNetwork?: string;
  wantFromNetwork?: string;

  // Extended profile (editable later)
  bio?: string;
  linkedinUrl?: string;
  skills?: string[];
  workExperience?: WorkExperience[];
  education?: Education[];
  resumeUrl?: string;

  // Flags
  onboardingCompleted: boolean;
  isVerified: boolean;

  // Timestamps (stored as Firestore Timestamp, but we expose as ISO when needed)
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  isRead: boolean;
  createdAt: unknown;
}

export interface Conversation {
  id: string;
  participants: string[]; // [uid1, uid2] sorted
  lastMessage?: string;
  lastMessageAt?: unknown;
  createdAt: unknown;
  updatedAt: unknown;
}
