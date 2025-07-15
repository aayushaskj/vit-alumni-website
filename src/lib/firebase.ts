import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyD_p_6crnOMCx9GPnMOovsP0ufo-G6A2Ts",
  authDomain: "vit-alumni-website.firebaseapp.com",
  projectId: "vit-alumni-website",
  storageBucket: "vit-alumni-website.firebasestorage.app",
  messagingSenderId: "638713842927",
  appId: "1:638713842927:web:cdb9edcdc15c5f55a1df1a",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;