import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { showError } from '../../form-utils';

// 7. Reusable form input
@Component({
  selector: 'app-form-input',
  imports: [ReactiveFormsModule],
  templateUrl: './form-input.html'
})
export class FormInput {
  // Data from parent
  readonly control = input.required<FormControl>();
  readonly fieldId = input.required<string>();
  readonly label = input.required<string>();
  readonly type = input('text');
  readonly autocomplete = input<string>();
  readonly errorText = input(''); // Shown for wrong format

  protected readonly showError = showError;
}
