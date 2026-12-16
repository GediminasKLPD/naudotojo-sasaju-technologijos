import { TestBed } from '@angular/core/testing';
import { CompanyForm } from './company-form';
import { Company } from '../company';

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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyForm],
    }).compileComponents();

    component = TestBed.createComponent(CompanyForm).componentInstance;
    form = component['form'];
  });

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

  it('emits the company on a valid submit', () => {
    const emitted: Company[] = [];
    component.registered.subscribe(company => emitted.push(company));

    form.setValue(VALID_COMPANY);
    component['submit']();

    expect(emitted).toEqual([VALID_COMPANY]);
  });

  it('does not emit and marks fields as touched on an invalid submit', () => {
    const emitted: Company[] = [];
    component.registered.subscribe(company => emitted.push(company));

    component['submit']();

    expect(emitted).toEqual([]);
    expect(form.controls.name.touched).toBe(true);
    expect(form.controls.email.touched).toBe(true);
  });
});
