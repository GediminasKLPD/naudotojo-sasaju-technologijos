import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, authErrorMessage } from '../../auth.service';
import { Button } from '../../components/button/button';
import { FormInput } from '../../components/form-input/form-input';

// 7. Login page
@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink, Button, FormInput],
  templateUrl: './login.html'
})
export class LoginPage {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  // 11. Validation
  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  // 4. Log in
  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);

    try {
      const { email, password } = this.form.getRawValue();
      await this.authService.login(email, password);
      await this.router.navigate(['/recipes']);
    } catch (error) {
      this.errorMessage.set(authErrorMessage(error));
    } finally {
      this.submitting.set(false);
    }
  }
}
