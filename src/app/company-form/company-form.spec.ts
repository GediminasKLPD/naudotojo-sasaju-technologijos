import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CompanyForm } from './company-form';
import { Company } from '../company';
import { FIREBASE_URL } from '../firebase';

const COMPANIES_URL = `${FIREBASE_URL}/companies.json`;

const VALID_COMPANY: Company = {
  name: 'UAB Pavyzdys',
  code: '123456789',
  vatCode: 'LT123456789',
  address: 'Gedimino pr. 1, Vilnius',
  email: 'info@pavyzdys.lt',
  phone: '+37065312345'
};

describe('CompanyForm', () => {
  let component: CompanyForm;
  let form: CompanyForm['form'];
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyForm],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    component = TestBed.createComponent(CompanyForm).componentInstance;
    form = component['form'];
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  const isValid = (field: keyof Company, value: string) => {
    form.controls[field].setValue(value);
    return form.controls[field].valid;
  };

  it('accepts a fully filled-in company', () => {
    form.setValue(VALID_COMPANY);
    expect(form.valid).toBe(true);
  });

  it('only requires name and email', () => {
    form.setValue({ ...VALID_COMPANY, code: '', vatCode: '', address: '', phone: '' });
    expect(form.valid).toBe(true);
  });

  it('requires a name of 2-30 characters', () => {
    expect(isValid('name', '')).toBe(false);
    expect(isValid('name', 'A')).toBe(false);
    expect(isValid('name', '  ')).toBe(false);
    expect(isValid('name', 'AB')).toBe(true);
    expect(isValid('name', 'A'.repeat(30))).toBe(true);
    expect(isValid('name', 'A'.repeat(31))).toBe(false);
  });

  it('only allows digits in the company code', () => {
    expect(isValid('code', '123456789')).toBe(true);
    expect(isValid('code', '12345a')).toBe(false);
    expect(isValid('code', '123 456')).toBe(false);
  });

  it('allows digits or LT + digits in the VAT code', () => {
    expect(isValid('vatCode', '123456789')).toBe(true);
    expect(isValid('vatCode', 'LT123456789')).toBe(true);
    expect(isValid('vatCode', 'LV123456789')).toBe(false);
    expect(isValid('vatCode', 'LT')).toBe(false);
    expect(isValid('vatCode', 'LT12a')).toBe(false);
  });

  it('requires a valid email', () => {
    expect(isValid('email', '')).toBe(false);
    expect(isValid('email', 'info@pavyzdys.lt')).toBe(true);
    expect(isValid('email', 'info@pavyzdys')).toBe(false);
    expect(isValid('email', 'info.pavyzdys.lt')).toBe(false);
  });

  it('requires the phone to be + and digits, 10-12 characters long', () => {
    expect(isValid('phone', '+37065312345')).toBe(true);
    expect(isValid('phone', '+370653123')).toBe(true);
    expect(isValid('phone', '+37065312')).toBe(false);
    expect(isValid('phone', '+370653123456')).toBe(false);
    expect(isValid('phone', '37065312345')).toBe(false);
    expect(isValid('phone', '+370 653 12345')).toBe(false);
  });

  it('saves a valid company, shows a success message and clears the form', () => {
    form.setValue(VALID_COMPANY);
    component['submit']();

    expect(component['saving']()).toBe(true);

    const req = httpTesting.expectOne(COMPANIES_URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(VALID_COMPANY);
    req.flush({ name: '-abc123' });

    expect(component['saving']()).toBe(false);
    expect(component['successMessage']()).toContain('UAB Pavyzdys');
    expect(component['errorMessage']()).toBeNull();
    expect(form.controls.name.value).toBe('');
  });

  it('shows an error message and keeps the input when saving fails', () => {
    form.setValue(VALID_COMPANY);
    component['submit']();

    httpTesting.expectOne(COMPANIES_URL).flush(null, { status: 503, statusText: 'Service Unavailable' });

    expect(component['saving']()).toBe(false);
    expect(component['errorMessage']()).toBeTruthy();
    expect(component['successMessage']()).toBeNull();
    expect(form.getRawValue()).toEqual(VALID_COMPANY);
  });

  it('ignores a second submit while saving', () => {
    form.setValue(VALID_COMPANY);
    component['submit']();
    component['submit']();

    httpTesting.expectOne(COMPANIES_URL).flush({ name: '-abc123' });
  });

  it('does not save and marks fields as touched on an invalid submit', () => {
    component['submit']();

    httpTesting.expectNone(COMPANIES_URL);
    expect(form.controls.name.touched).toBe(true);
    expect(form.controls.email.touched).toBe(true);
  });
});
