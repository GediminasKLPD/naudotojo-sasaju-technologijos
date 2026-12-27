import { AbstractControl } from '@angular/forms';

// 11. Show field error after touch
export function showError(control: AbstractControl): boolean {
  return control.invalid && control.touched;
}
