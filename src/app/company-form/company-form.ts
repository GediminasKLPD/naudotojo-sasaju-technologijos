import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Company } from '../company';
import { CompanyService, databaseErrorMessage } from '../company.service';

const DIGITS_ONLY = /^\d+$/;
const VAT_CODE = /^(LT)?\d+$/;
// Validators.email accepts "name@host" without a domain ending, so also require one.
const EMAIL_WITH_DOMAIN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// "+" followed by 9-11 digits, i.e. 10-12 characters in total, e.g. +37065312345.
const PHONE = /^\+\d{9,11}$/;
const NOT_BLANK = /\S/;

@Component({
  selector: 'app-company-form',
  imports: [ReactiveFormsModule],
  templateUrl: './company-form.html'
})
export class CompanyForm {
  private readonly companyService = inject(CompanyService);

  protected readonly saving = signal(false);
  protected readonly successMessage = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(30), Validators.pattern(NOT_BLANK)]],
    code: ['', Validators.pattern(DIGITS_ONLY)],
    vatCode: ['', Validators.pattern(VAT_CODE)],
    address: [''],
    email: ['', [Validators.required, Validators.email, Validators.pattern(EMAIL_WITH_DOMAIN)]],
    phone: ['', Validators.pattern(PHONE)]
  });

  protected isInvalid(field: keyof Company): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  protected submit(): void {
    if (this.saving()) {
      return;
    }

    this.successMessage.set(null);
    this.errorMessage.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);

    this.companyService.add(this.form.getRawValue())
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: saved => {
          this.successMessage.set(`"${saved.name}" was saved successfully.`);
          this.form.reset();
        },
        error: error => this.errorMessage.set(databaseErrorMessage(error, 'save'))
      });
  }
}
