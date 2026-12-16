import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthForm } from './auth-form';
import { AuthService } from '../auth.service';

const AUTH_URL = 'https://identitytoolkit.googleapis.com/v1/accounts';

const AUTH_RESPONSE = {
  localId: 'uid-1',
  email: 'jonas@pavyzdys.lt',
  idToken: 'id-token-123',
  refreshToken: 'refresh-token',
  expiresIn: '3600'
};

describe('AuthForm', () => {
  let component: AuthForm;
  let form: AuthForm['form'];
  let httpTesting: HttpTestingController;
  let authService: AuthService;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [AuthForm],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    component = TestBed.createComponent(AuthForm).componentInstance;
    form = component['form'];
    httpTesting = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    httpTesting.verify();
    authService.logOut();
  });

  it('requires a valid email and a password of at least 6 characters', () => {
    form.setValue({ email: 'jonas', password: '12345' });
    expect(form.controls.email.valid).toBe(false);
    expect(form.controls.password.valid).toBe(false);

    form.setValue({ email: 'jonas@pavyzdys.lt', password: '123456' });
    expect(form.valid).toBe(true);
  });

  it('does not send anything for an invalid form', () => {
    component['submit']();

    httpTesting.expectNone(() => true);
    expect(form.controls.email.touched).toBe(true);
  });

  it('logs in by default', () => {
    form.setValue({ email: 'jonas@pavyzdys.lt', password: 'secret1' });
    component['submit']();

    expect(component['submitting']()).toBe(true);
    httpTesting.expectOne(r => r.url === `${AUTH_URL}:signInWithPassword`).flush(AUTH_RESPONSE);

    expect(component['submitting']()).toBe(false);
    expect(authService.user()?.email).toBe('jonas@pavyzdys.lt');
  });

  it('registers after switching to register mode', () => {
    component['switchMode']();
    form.setValue({ email: 'jonas@pavyzdys.lt', password: 'secret1' });
    component['submit']();

    httpTesting.expectOne(r => r.url === `${AUTH_URL}:signUp`).flush(AUTH_RESPONSE);

    expect(authService.user()?.email).toBe('jonas@pavyzdys.lt');
  });

  it('shows a readable message for wrong credentials', () => {
    form.setValue({ email: 'jonas@pavyzdys.lt', password: 'wrong-password' });
    component['submit']();

    httpTesting.expectOne(() => true)
      .flush({ error: { message: 'INVALID_LOGIN_CREDENTIALS' } }, { status: 400, statusText: 'Bad Request' });

    expect(component['errorMessage']()).toBe('Incorrect email or password.');
    expect(component['submitting']()).toBe(false);
    expect(authService.user()).toBeNull();
  });

  it('clears the error message when switching modes', () => {
    form.setValue({ email: 'jonas@pavyzdys.lt', password: 'wrong-password' });
    component['submit']();
    httpTesting.expectOne(() => true)
      .flush({ error: { message: 'INVALID_LOGIN_CREDENTIALS' } }, { status: 400, statusText: 'Bad Request' });

    component['switchMode']();

    expect(component['errorMessage']()).toBeNull();
  });
});
