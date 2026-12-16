import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService, authErrorMessage } from '../auth.service';

type Mode = 'login' | 'register';

@Component({
  selector: 'app-auth-form',
  imports: [ReactiveFormsModule],
  templateUrl: './auth-form.html'
})
export class AuthForm {
  private readonly authService = inject(AuthService);

  protected readonly mode = signal<Mode>('login');
  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    // Firebase requires passwords of at least 6 characters.
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  protected isInvalid(field: 'email' | 'password'): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  protected switchMode(): void {
    this.mode.update(mode => (mode === 'login' ? 'register' : 'login'));
    this.errorMessage.set(null);
  }

  protected submit(): void {
    if (this.submitting()) {
      return;
    }

    this.errorMessage.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.getRawValue();
    const request = this.mode() === 'login'
      ? this.authService.logIn(email, password)
      : this.authService.signUp(email, password);

    this.submitting.set(true);

    request
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        error: error => this.errorMessage.set(authErrorMessage(error))
      });
  }
}
