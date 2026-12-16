import { HttpClient } from '@angular/common/http';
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
        error: () => this.loadError.set('Could not load companies from the database.')
      });
  }

  add(company: Company): Observable<StoredCompany> {
    return this.http.post<{ name: string }>(this.url, company).pipe(
      map(({ name }) => ({ id: name, ...company })),
      tap(saved => this.companies.update(companies => [...companies, saved]))
    );
  }
}
