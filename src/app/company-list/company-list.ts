import { Component, OnInit, inject } from '@angular/core';
import { CompanyService } from '../company.service';

@Component({
  selector: 'app-company-list',
  templateUrl: './company-list.html'
})
export class CompanyList implements OnInit {
  protected readonly companyService = inject(CompanyService);

  ngOnInit(): void {
    this.companyService.load();
  }
}
