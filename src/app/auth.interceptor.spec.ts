import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { FIREBASE_URL } from './firebase';

const COMPANIES_URL = `${FIREBASE_URL}/companies.json`;

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let authService: AuthService;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()]
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    httpTesting.verify();
    authService.logOut();
  });

  it('adds the token to database requests when logged in', () => {
    authService.user.set({ id: 'uid-1', email: 'jonas@pavyzdys.lt', token: 'id-token-123', expiresAt: Date.now() + 60_000 });

    http.get(COMPANIES_URL).subscribe();

    const req = httpTesting.expectOne(r => r.url === COMPANIES_URL);
    expect(req.request.params.get('auth')).toBe('id-token-123');
    req.flush(null);
  });

  it('sends database requests without a token when logged out', () => {
    http.get(COMPANIES_URL).subscribe();

    const req = httpTesting.expectOne(r => r.url === COMPANIES_URL);
    expect(req.request.params.has('auth')).toBe(false);
    req.flush(null);
  });

  it('does not send the token to other servers', () => {
    authService.user.set({ id: 'uid-1', email: 'jonas@pavyzdys.lt', token: 'id-token-123', expiresAt: Date.now() + 60_000 });

    http.get('https://example.com/data.json').subscribe();

    const req = httpTesting.expectOne('https://example.com/data.json');
    expect(req.request.params.has('auth')).toBe(false);
    req.flush(null);
  });
});
