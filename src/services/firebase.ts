import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, type Auth } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, type Firestore } from 'firebase/firestore';

// Environment variables
const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
const appId = import.meta.env.VITE_FIREBASE_APP_ID;
const useEmulator = import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true';

// Validate whether real Firebase configuration is present
export const isFirebaseConfigured: boolean = Boolean(
  apiKey &&
  projectId &&
  apiKey !== 'your_api_key_here' &&
  projectId !== 'your_project_id' &&
  !apiKey.includes('your_')
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  const firebaseConfig = {
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
  };

  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    db = getFirestore(app);

    if (useEmulator && typeof window !== 'undefined') {
      try {
        connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
        connectFirestoreEmulator(db, 'localhost', 8080);
        console.info('Connected to Firebase Local Emulators (Auth: 9099, Firestore: 8080)');
      } catch (emuErr) {
        console.warn('Firebase emulator connection note:', emuErr);
      }
    }

    console.info('CampusShield: Connected to Live Firebase Cloud Backend for project:', projectId);
  } catch (error) {
    console.error('Failed to initialize Firebase with provided credentials:', error);
  }
} else {
  console.info(
    'CampusShield: Firebase credentials not yet set in .env. Running in Offline Demo Mode with full local simulation & pre-seeded accounts.'
  );
}

export { app, auth, db };
