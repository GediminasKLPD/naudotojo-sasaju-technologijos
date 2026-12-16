import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { FIREBASE_API_KEY } from './firebase';

export interface AuthUser {
  id: string;
  email: string;
  token: string;
  expiresAt: number;
}

// Response of the Firebase Authentication REST API (accounts:signUp / accounts:signInWithPassword).
interface AuthResponse {
  localId: string;
  email: string;
  idToken: string;
  refreshToken: string;
  expiresIn: string;
}

const AUTH_URL = 'https://identitytoolkit.googleapis.com/v1/accounts';
const STORAGE_KEY = 'authUser';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private logoutTimer?: ReturnType<typeof setTimeout>;

  readonly user = signal<AuthUser | null>(null);

  constructor() {
    this.restoreSession();
  }

  signUp(email: string, password: string): Observable<AuthUser> {
    return this.authenticate('signUp', email, password);
  }

  logIn(email: string, password: string): Observable<AuthUser> {
    return this.authenticate('signInWithPassword', email, password);
  }

  logOut(): void {
    clearTimeout(this.logoutTimer);
    this.user.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  private authenticate(endpoint: string, email: string, password: string): Observable<AuthUser> {
    return this.http
      .post<AuthResponse>(
        `${AUTH_URL}:${endpoint}`,
        { email, password, returnSecureToken: true },
        { params: { key: FIREBASE_API_KEY } }
      )
      .pipe(
        map(response => ({
          id: response.localId,
          email: response.email,
          token: response.idToken,
          expiresAt: Date.now() + Number(response.expiresIn) * 1000
        })),
        tap(user => this.startSession(user))
      );
  }

  private startSession(user: AuthUser): void {
    this.user.set(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));

    // Firebase ID tokens expire (after an hour), so log out when that happens.
    clearTimeout(this.logoutTimer);
    this.logoutTimer = setTimeout(() => this.logOut(), user.expiresAt - Date.now());
  }

  private restoreSession(): void {
    let user: AuthUser | null = null;
    try {
      user = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    } catch {
      // Ignore a corrupted session; the user just logs in again.
    }

    if (user && user.expiresAt > Date.now()) {
      this.startSession(user);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
}

export function authErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Something went wrong. Please try again.';
  }

  if (error.status === 0) {
    return 'Could not connect to the server. Check your internet connection.';
  }

  // Firebase returns codes like "EMAIL_EXISTS", sometimes followed by details,
  // e.g. "WEAK_PASSWORD : Password should be at least 6 characters".
  const code: string = error.error?.error?.message ?? '';

  switch (code.split(' ')[0]) {
    case 'INVALID_LOGIN_CREDENTIALS':
    case 'EMAIL_NOT_FOUND':
    case 'INVALID_PASSWORD':
      return 'Incorrect email or password.';
    case 'EMAIL_EXISTS':
      return 'An account with this email already exists.';
    case 'WEAK_PASSWORD':
      return 'Password must be at least 6 characters long.';
    case 'INVALID_EMAIL':
      return 'Enter a valid email address.';
    case 'USER_DISABLED':
      return 'This account has been disabled.';
    case 'TOO_MANY_ATTEMPTS_TRY_LATER':
      return 'Too many attempts. Please try again later.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
