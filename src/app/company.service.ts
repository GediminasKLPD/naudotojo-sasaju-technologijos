import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, finalize, map, tap } from 'rxjs';
import { Company, StoredCompany } from './company';
import { FIREBASE_URL } from './firebase';

@Injectable({ providedIn: 'root' })
export class CompanyService {
  private readonly http = inject(HttpClient);
  private readonly url = `${FIREBASE_URL}/companies.json`;

  readonly companies = signal<StoredCompany[]>([]);
  readonly loading = signal(false);
  readonly loadError = signal<string | null>(null);

  load(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.http.get<Record<string, Company> | null>(this.url)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: data => {
          const companies = Object.entries(data ?? {}).map(([id, company]) => ({ id, ...company }));
          this.companies.set(companies);
        },
        error: error => this.loadError.set(databaseErrorMessage(error, 'load'))
      });
  }

  add(company: Company): Observable<StoredCompany> {
    return this.http.post<{ name: string }>(this.url, company).pipe(
      map(({ name }) => ({ id: name, ...company })),
      tap(saved => this.companies.update(companies => [...companies, saved]))
    );
  }

  clear(): void {
    this.companies.set([]);
    this.loadError.set(null);
  }
}

export function databaseErrorMessage(error: unknown, action: 'load' | 'save'): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Could not connect to the database. Check your internet connection.';
    }

    // Firebase answers 401 "Permission denied" when the database rules don't allow the request.
    if (error.status === 401 || error.status === 403) {
      return action === 'load'
        ? "You don't have permission to view companies. Try logging in again."
        : "You don't have permission to save companies. Try logging in again.";
    }
  }

  return action === 'load'
    ? 'Could not load companies from the database.'
    : 'Could not save the company. Please try again.';
}
