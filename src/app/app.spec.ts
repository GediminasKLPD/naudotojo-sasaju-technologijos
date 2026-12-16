import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';
import { authInterceptor } from './auth.interceptor';
import { AuthService, AuthUser } from './auth.service';
import { FIREBASE_URL } from './firebase';

const COMPANIES_URL = `${FIREBASE_URL}/companies.json`;

const USER: AuthUser = {
  id: 'uid-1',
  email: 'jonas@pavyzdys.lt',
  token: 'id-token-123',
  expiresAt: Date.now() + 3_600_000
};

describe('App', () => {
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()]
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    TestBed.inject(AuthService).logOut();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows the login form and loads no data when logged out', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Mini CRM');
    expect(compiled.querySelector('app-auth-form')).not.toBeNull();
    expect(compiled.querySelector('app-company-list')).toBeNull();
    httpTesting.expectNone(() => true);
  });

  it('loads the companies with the user\'s token once logged in', async () => {
    TestBed.inject(AuthService).user.set(USER);

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const req = httpTesting.expectOne(r => r.url === COMPANIES_URL);
    expect(req.request.params.get('auth')).toBe(USER.token);
    req.flush(null);

    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain(USER.email);
    expect(compiled.querySelector('app-company-list')).not.toBeNull();
    expect(compiled.querySelector('app-auth-form')).toBeNull();
  });

  it('goes back to the login form after logging out', async () => {
    TestBed.inject(AuthService).user.set(USER);

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    httpTesting.expectOne(r => r.url === COMPANIES_URL).flush(null);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const logOutButton = Array.from(compiled.querySelectorAll('button')).find(b => b.textContent?.includes('Log out'));
    logOutButton!.click();
    await fixture.whenStable();

    expect(TestBed.inject(AuthService).user()).toBeNull();
    expect(compiled.querySelector('app-auth-form')).not.toBeNull();
    expect(compiled.querySelector('app-company-list')).toBeNull();
  });
});
