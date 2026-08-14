import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  getDocs, 
  onSnapshot,
  query,
  orderBy
} from 'firebase/firestore';

// Load config from firebase-applet-config.json
let firebaseConfig = {
  projectId: "gen-lang-client-0366935174",
  appId: "1:318945584509:web:4e4ddeef294728477f9814",
  apiKey: "AIzaSyBDHtp1fuz_xGxTmsazKLas-eTut4uAx2w",
  authDomain: "gen-lang-client-0366935174.firebaseapp.com",
  storageBucket: "gen-lang-client-0366935174.firebasestorage.app",
  messagingSenderId: "318945584509",
};

// Initialize Firebase App safely
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const googleProvider = new GoogleAuthProvider();

export async function loginWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export { 
  onAuthStateChanged, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  getDocs, 
  onSnapshot,
  query,
  orderBy
};
export type { User };
