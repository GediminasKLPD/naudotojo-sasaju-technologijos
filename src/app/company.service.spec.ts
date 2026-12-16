import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Company } from './company';
import { CompanyService, databaseErrorMessage } from './company.service';
import { FIREBASE_URL } from './firebase';

const COMPANIES_URL = `${FIREBASE_URL}/companies.json`;

const COMPANY: Company = {
  name: 'UAB Pavyzdys',
  code: '123456789',
  vatCode: 'LT123456789',
  address: 'Gedimino pr. 1, Vilnius',
  email: 'info@pavyzdys.lt',
  phone: '+37065312345'
};

describe('CompanyService', () => {
  let service: CompanyService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(CompanyService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('loads companies, turning the Firebase id-keyed object into a list', () => {
    service.load();
    expect(service.loading()).toBe(true);

    httpTesting.expectOne(COMPANIES_URL).flush({ '-a': COMPANY, '-b': { ...COMPANY, name: 'UAB Kitas' } });

    expect(service.loading()).toBe(false);
    expect(service.companies()).toEqual([
      { id: '-a', ...COMPANY },
      { id: '-b', ...COMPANY, name: 'UAB Kitas' }
    ]);
  });

  it('treats an empty database (null) as no companies', () => {
    service.load();
    httpTesting.expectOne(COMPANIES_URL).flush(null);

    expect(service.companies()).toEqual([]);
    expect(service.loadError()).toBeNull();
  });

  it('sets an error message when loading fails, and clears it on retry', () => {
    service.load();
    httpTesting.expectOne(COMPANIES_URL).flush(null, { status: 503, statusText: 'Service Unavailable' });

    expect(service.loading()).toBe(false);
    expect(service.loadError()).toBeTruthy();

    service.load();
    expect(service.loadError()).toBeNull();
    httpTesting.expectOne(COMPANIES_URL).flush(null);
  });

  it('adds a saved company to the list using the id Firebase returns', () => {
    let saved: unknown;
    service.add(COMPANY).subscribe(result => saved = result);

    const req = httpTesting.expectOne(COMPANIES_URL);
    expect(req.request.method).toBe('POST');
    req.flush({ name: '-new' });

    expect(saved).toEqual({ id: '-new', ...COMPANY });
    expect(service.companies()).toEqual([{ id: '-new', ...COMPANY }]);
  });

  it('does not add anything to the list when saving fails', () => {
    service.add(COMPANY).subscribe({ error: () => {} });
    httpTesting.expectOne(COMPANIES_URL).flush(null, { status: 503, statusText: 'Service Unavailable' });

    expect(service.companies()).toEqual([]);
  });

  it('reports missing permissions when Firebase denies loading', () => {
    service.load();
    httpTesting.expectOne(COMPANIES_URL)
      .flush({ error: 'Permission denied' }, { status: 401, statusText: 'Unauthorized' });

    expect(service.loadError()).toContain("don't have permission");
  });

  it('clears the loaded data, e.g. on logout', () => {
    service.load();
    httpTesting.expectOne(COMPANIES_URL).flush({ '-a': COMPANY });

    service.clear();

    expect(service.companies()).toEqual([]);
    expect(service.loadError()).toBeNull();
  });
});

describe('databaseErrorMessage', () => {
  it('reports connection problems', () => {
    expect(databaseErrorMessage(new HttpErrorResponse({ status: 0 }), 'load')).toContain('Could not connect');
  });

  it('reports missing permissions for both loading and saving', () => {
    const denied = new HttpErrorResponse({ status: 401 });
    expect(databaseErrorMessage(denied, 'load')).toContain('permission to view');
    expect(databaseErrorMessage(denied, 'save')).toContain('permission to save');
  });

  it('falls back to a generic load or save message', () => {
    const serverError = new HttpErrorResponse({ status: 500 });
    expect(databaseErrorMessage(serverError, 'load')).toBe('Could not load companies from the database.');
    expect(databaseErrorMessage(serverError, 'save')).toBe('Could not save the company. Please try again.');
  });
});
