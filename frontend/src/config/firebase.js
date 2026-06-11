import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAG00RRe-8IOAz2VMEu6z5m6Ijc4hOCbxM",
  authDomain: "ai-bot-7f8ec.firebaseapp.com",
  projectId: "ai-bot-7f8ec",
  storageBucket: "ai-bot-7f8ec.firebasestorage.app",
  messagingSenderId: "205682327803",
  appId: "1:205682327803:web:362664f4f8dc208f86f05e",
  measurementId: "G-LCR78SVRQ9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize Google Auth Provider
export const googleProvider = new GoogleAuthProvider();

// Initialize Analytics (only in browser environment)
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;
