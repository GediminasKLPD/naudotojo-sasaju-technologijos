import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth.service';
import { Button } from '../button/button';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, Button],
  templateUrl: './navbar.html'
})
export class Navbar {
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // 4. Log out
  protected async logout(): Promise<void> {
    await this.router.navigate(['/login']); // Leave page first
    await this.authService.logout();
  }
}
