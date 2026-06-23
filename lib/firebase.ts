import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDWvCf3PqpAux4EMJAYAcdiHY5eVU_BTzI",
  authDomain: "arize-3c35b.firebaseapp.com",
  projectId: "arize-3c35b",
  storageBucket: "arize-3c35b.firebasestorage.app",
  messagingSenderId: "870853017061",
  appId: "1:870853017061:web:4bd95b58679944b973030c"
};

// Initialize Firebase only if it hasn't been initialized yet
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
