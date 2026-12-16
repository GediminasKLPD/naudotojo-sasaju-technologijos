import { Component } from '@angular/core';
import { CompanyForm } from './company-form/company-form';
import { CompanyList } from './company-list/company-list';

@Component({
  selector: 'app-root',
  imports: [CompanyForm, CompanyList],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
