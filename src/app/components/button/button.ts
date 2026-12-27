import { Component, input, output } from '@angular/core';

// 7. Reusable button
@Component({
  selector: 'app-button',
  templateUrl: './button.html'
})
export class Button {
  // Data from parent
  readonly text = input.required<string>();
  readonly loadingText = input('Loading...');
  readonly loading = input(false);
  readonly buttonType = input<'button' | 'submit'>('button');
  readonly buttonClass = input('btn-primary');

  // Event to parent
  readonly clicked = output<void>();
}
