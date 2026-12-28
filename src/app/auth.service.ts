import { Injectable, signal } from '@angular/core';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import { auth } from './firebase';
import { AppUser } from './models/app-user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Current user (null = logged out)
  readonly user = signal<AppUser | null>(null);

  constructor() {
    // Sync with Firebase
    onAuthStateChanged(auth, user => this.user.set(user ? toAppUser(user) : null));
  }

  // 4. Register
  async register(displayName: string, email: string, password: string): Promise<void> {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(user, { displayName });
    // Name isn't in the first auth event
    this.user.set(toAppUser(user));
  }

  // 4. Log in
  async login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(auth, email, password);
  }

  // 4. Log out
  logout(): Promise<void> {
    return signOut(auth);
  }
}

function toAppUser(user: User): AppUser {
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName || user.email || 'User'
  };
}

// Readable auth errors
export function authErrorMessage(error: unknown): string {
  switch ((error as { code?: string })?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Could not connect. Check your internet connection.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
