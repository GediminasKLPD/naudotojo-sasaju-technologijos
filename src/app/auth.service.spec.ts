import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService, AuthUser, authErrorMessage } from './auth.service';
import { FIREBASE_API_KEY } from './firebase';

const AUTH_URL = 'https://identitytoolkit.googleapis.com/v1/accounts';

const AUTH_RESPONSE = {
  localId: 'uid-1',
  email: 'jonas@pavyzdys.lt',
  idToken: 'id-token-123',
  refreshToken: 'refresh-token',
  expiresIn: '3600'
};

function firebaseError(message: string): HttpErrorResponse {
  return new HttpErrorResponse({ status: 400, error: { error: { code: 400, message } } });
}

describe('AuthService', () => {
  let httpTesting: HttpTestingController;

  const createService = () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    httpTesting = TestBed.inject(HttpTestingController);
    return TestBed.inject(AuthService);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    httpTesting.verify();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('logs in through the Firebase signInWithPassword endpoint', () => {
    const service = createService();
    service.logIn('jonas@pavyzdys.lt', 'secret1').subscribe();

    const req = httpTesting.expectOne(r => r.url === `${AUTH_URL}:signInWithPassword`);
    expect(req.request.method).toBe('POST');
    expect(req.request.params.get('key')).toBe(FIREBASE_API_KEY);
    expect(req.request.body).toEqual({ email: 'jonas@pavyzdys.lt', password: 'secret1', returnSecureToken: true });
    req.flush(AUTH_RESPONSE);

    expect(service.user()).toEqual({
      id: 'uid-1',
      email: 'jonas@pavyzdys.lt',
      token: 'id-token-123',
      expiresAt: Date.now() + 3_600_000
    });
  });

  it('registers through the Firebase signUp endpoint and logs the user in', () => {
    const service = createService();
    service.signUp('jonas@pavyzdys.lt', 'secret1').subscribe();

    httpTesting.expectOne(r => r.url === `${AUTH_URL}:signUp`).flush(AUTH_RESPONSE);

    expect(service.user()?.email).toBe('jonas@pavyzdys.lt');
  });

  it('stays logged out when logging in fails', () => {
    const service = createService();
    service.logIn('jonas@pavyzdys.lt', 'wrong-password').subscribe({ error: () => {} });

    httpTesting.expectOne(r => r.url === `${AUTH_URL}:signInWithPassword`)
      .flush({ error: { message: 'INVALID_LOGIN_CREDENTIALS' } }, { status: 400, statusText: 'Bad Request' });

    expect(service.user()).toBeNull();
    expect(localStorage.getItem('authUser')).toBeNull();
  });

  it('logs out and forgets the session', () => {
    const service = createService();
    service.logIn('jonas@pavyzdys.lt', 'secret1').subscribe();
    httpTesting.expectOne(() => true).flush(AUTH_RESPONSE);

    service.logOut();

    expect(service.user()).toBeNull();
    expect(localStorage.getItem('authUser')).toBeNull();
  });

  it('logs out automatically when the token expires', () => {
    const service = createService();
    service.logIn('jonas@pavyzdys.lt', 'secret1').subscribe();
    httpTesting.expectOne(() => true).flush(AUTH_RESPONSE);

    vi.advanceTimersByTime(3_600_000 - 1);
    expect(service.user()).not.toBeNull();

    vi.advanceTimersByTime(1);
    expect(service.user()).toBeNull();
  });

  it('restores a saved session after a page reload', () => {
    const saved: AuthUser = { id: 'uid-1', email: 'jonas@pavyzdys.lt', token: 'id-token-123', expiresAt: Date.now() + 60_000 };
    localStorage.setItem('authUser', JSON.stringify(saved));

    const service = createService();

    expect(service.user()).toEqual(saved);
  });

  it('ignores an expired saved session', () => {
    const saved: AuthUser = { id: 'uid-1', email: 'jonas@pavyzdys.lt', token: 'id-token-123', expiresAt: Date.now() - 1 };
    localStorage.setItem('authUser', JSON.stringify(saved));

    const service = createService();

    expect(service.user()).toBeNull();
    expect(localStorage.getItem('authUser')).toBeNull();
  });
});

describe('authErrorMessage', () => {
  it('reports wrong credentials', () => {
    expect(authErrorMessage(firebaseError('INVALID_LOGIN_CREDENTIALS'))).toBe('Incorrect email or password.');
    expect(authErrorMessage(firebaseError('EMAIL_NOT_FOUND'))).toBe('Incorrect email or password.');
    expect(authErrorMessage(firebaseError('INVALID_PASSWORD'))).toBe('Incorrect email or password.');
  });

  it('reports registration problems', () => {
    expect(authErrorMessage(firebaseError('EMAIL_EXISTS'))).toBe('An account with this email already exists.');
    expect(authErrorMessage(firebaseError('WEAK_PASSWORD : Password should be at least 6 characters')))
      .toBe('Password must be at least 6 characters long.');
  });

  it('reports connection problems', () => {
    expect(authErrorMessage(new HttpErrorResponse({ status: 0 }))).toContain('Could not connect');
  });

  it('falls back to a generic message', () => {
    expect(authErrorMessage(firebaseError('SOMETHING_NEW'))).toBe('Something went wrong. Please try again.');
    expect(authErrorMessage(new Error('boom'))).toBe('Something went wrong. Please try again.');
  });
});
