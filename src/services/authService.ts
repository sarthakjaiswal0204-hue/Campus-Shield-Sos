import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';
import type { UserProfile, UserRole } from '../types';
import {
  getStoredUsers,
  saveStoredUsers,
  getStoredSession,
  setStoredSession,
  onStorageEvent,
} from './mockStorage';

/**
 * Fetch a user profile by UID from Firestore.
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (isFirebaseConfigured && db) {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        return userDoc.data() as UserProfile;
      }
    } catch (error) {
      console.error('Error fetching user profile from Firestore:', error);
      throw error;
    }
  }

  // Fallback to local storage
  const users = getStoredUsers();
  const match = users.find((u) => u.uid === uid);
  if (match) {
    const { passwordHash: _, ...profile } = match;
    return profile;
  }
  return null;
}

/**
 * Login with email and password.
 * Resolves with the user's profile and authorized role.
 */
export async function loginUser(email: string, password: string): Promise<UserProfile> {
  const cleanEmail = email.trim().toLowerCase();

  if (isFirebaseConfigured && auth && db) {
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const profile = await getUserProfile(cred.user.uid);
      if (!profile) {
        throw new Error('User profile record not found in database. Contact administrator.');
      }
      return profile;
    } catch (error: any) {
      // Map Firebase error codes to friendly messages
      let message = 'Login failed. Please check your credentials.';
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
        message = 'Invalid email or password.';
      } else if (error.code === 'auth/too-many-requests') {
        message = 'Too many failed login attempts. Please try again later.';
      } else if (error.message) {
        message = error.message;
      }
      throw new Error(message);
    }
  }

  // Offline / Demo Mode authentication
  const users = getStoredUsers();
  const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user || user.passwordHash !== password) {
    throw new Error('Invalid email or password.');
  }

  const { passwordHash: _, ...profile } = user;
  setStoredSession(profile);
  return profile;
}

/**
 * Register a new Student account.
 * Note: Role is strictly locked to 'student'.
 */
export async function registerStudent(
  email: string,
  password: string,
  name: string,
  studentId: string,
  phone?: string
): Promise<UserProfile> {
  const cleanEmail = email.trim().toLowerCase();

  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  if (isFirebaseConfigured && auth && db) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      const profile: UserProfile = {
        uid: cred.user.uid,
        name: name.trim(),
        email: cleanEmail,
        role: 'student', // Security rule: Users cannot make themselves security or admin!
        studentId: studentId.trim(),
        phone: phone?.trim() || '',
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', cred.user.uid), profile);
      return profile;
    } catch (error: any) {
      let message = 'Registration failed.';
      if (error.code === 'auth/email-already-in-use') {
        message = 'An account with this email address already exists.';
      } else if (error.code === 'auth/weak-password') {
        message = 'Password is too weak. Must be at least 6 characters.';
      } else if (error.message) {
        message = error.message;
      }
      throw new Error(message);
    }
  }

  // Offline / Demo mode registration
  const users = getStoredUsers();
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email address already exists.');
  }

  const uid = 'student-' + Math.random().toString(36).substring(2, 9);
  const profile: UserProfile = {
    uid,
    name: name.trim(),
    email: cleanEmail,
    role: 'student',
    studentId: studentId.trim(),
    phone: phone?.trim() || '',
    createdAt: new Date().toISOString(),
  };

  users.push({ ...profile, passwordHash: password });
  saveStoredUsers(users);
  setStoredSession(profile);
  return profile;
}

/**
 * Helper to provision an authorized Security Staff account.
 * (For administrative setup / initial seeding)
 */
export async function provisionSecurityAccount(
  email: string,
  password: string,
  name: string,
  phone?: string,
  role: UserRole = 'security'
): Promise<UserProfile> {
  const cleanEmail = email.trim().toLowerCase();

  if (isFirebaseConfigured && auth && db) {
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    const profile: UserProfile = {
      uid: cred.user.uid,
      name: name.trim(),
      email: cleanEmail,
      role,
      phone: phone?.trim() || '',
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'users', cred.user.uid), profile);
    return profile;
  }

  const users = getStoredUsers();
  const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    existing.role = role;
    saveStoredUsers(users);
    const { passwordHash: _, ...profile } = existing;
    return profile;
  }

  const uid = 'security-' + Math.random().toString(36).substring(2, 9);
  const profile: UserProfile = {
    uid,
    name: name.trim(),
    email: cleanEmail,
    role,
    phone: phone?.trim() || '',
    createdAt: new Date().toISOString(),
  };
  users.push({ ...profile, passwordHash: password });
  saveStoredUsers(users);
  return profile;
}

/**
 * Sign out current user.
 */
export async function logoutUser(): Promise<void> {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
  setStoredSession(null);
}

/**
 * Subscribe to authentication state changes.
 */
export function subscribeToAuth(callback: (user: UserProfile | null) => void): () => void {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (fbUser) {
        try {
          const profile = await getUserProfile(fbUser.uid);
          callback(profile);
        } catch {
          callback(null);
        }
      } else {
        callback(null);
      }
    });
  }

  // Offline / Demo listener
  callback(getStoredSession());
  const unsubscribe = onStorageEvent((type) => {
    if (type === 'auth') {
      callback(getStoredSession());
    }
  });

  return unsubscribe;
}
