import { Component } from '@angular/core';
import { Company } from './company';
import { CompanyForm } from './company-form/company-form';

@Component({
  selector: 'app-root',
  imports: [CompanyForm],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected onRegistered(company: Company): void {
    console.log('Registered company:', company);
  }
}
