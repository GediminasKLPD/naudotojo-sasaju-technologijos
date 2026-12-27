import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, authErrorMessage } from '../../auth.service';
import { Button } from '../../components/button/button';
import { FormInput } from '../../components/form-input/form-input';

// 7. Register page
@Component({
  selector: 'app-register-page',
  imports: [ReactiveFormsModule, RouterLink, Button, FormInput],
  templateUrl: './register.html'
})
export class RegisterPage {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  // 11. Validation
  protected readonly form = inject(FormBuilder).nonNullable.group({
    displayName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(30)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]] // Firebase minimum
  });

  // 4. Register (password only goes to Firebase Auth)
  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);

    try {
      const { displayName, email, password } = this.form.getRawValue();
      await this.authService.register(displayName.trim(), email, password);
      await this.router.navigate(['/recipes']);
    } catch (error) {
      this.errorMessage.set(authErrorMessage(error));
    } finally {
      this.submitting.set(false);
    }
  }
}
