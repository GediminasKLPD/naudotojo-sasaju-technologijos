import { Component, inject, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Company } from '../company';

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
  readonly registered = output<Company>();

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
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.registered.emit(this.form.getRawValue());
  }
}
