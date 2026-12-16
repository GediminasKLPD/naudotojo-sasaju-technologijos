import { Component, inject } from '@angular/core';
import { AuthForm } from './auth-form/auth-form';
import { AuthService } from './auth.service';
import { CompanyForm } from './company-form/company-form';
import { CompanyList } from './company-list/company-list';
import { CompanyService } from './company.service';

@Component({
  selector: 'app-root',
  imports: [AuthForm, CompanyForm, CompanyList],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly authService = inject(AuthService);
  private readonly companyService = inject(CompanyService);

  protected logOut(): void {
    this.authService.logOut();
    this.companyService.clear();
  }
}
