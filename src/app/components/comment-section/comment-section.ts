import { Component, DestroyRef, OnInit, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { showError } from '../../form-utils';
import { RecipeComment } from '../../models/recipe-comment';
import { RecipeService, dbErrorMessage } from '../../recipe.service';
import { Button } from '../button/button';

// 9. Comments of one recipe
@Component({
  selector: 'app-comment-section',
  imports: [DatePipe, ReactiveFormsModule, Button],
  templateUrl: './comment-section.html'
})
export class CommentSection implements OnInit {
  private readonly recipeService = inject(RecipeService);
  private readonly destroyRef = inject(DestroyRef);

  readonly recipeId = input.required<string>();

  protected readonly showError = showError;
  protected readonly comments = signal<RecipeComment[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  // 11. Validation
  protected readonly form = inject(FormBuilder).nonNullable.group({
    text: ['', [Validators.required, Validators.maxLength(500)]]
  });

  ngOnInit(): void {
    // Realtime comments
    this.recipeService.watchComments(this.recipeId())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: comments => {
          this.comments.set(comments);
          this.loading.set(false);
        },
        error: error => {
          this.error.set(dbErrorMessage(error));
          this.loading.set(false);
        }
      });
  }

  protected async add(): Promise<void> {
    if (this.form.invalid || !this.form.getRawValue().text.trim()) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.saveError.set(null);

    try {
      await this.recipeService.addComment(this.recipeId(), this.form.getRawValue().text.trim());
      this.form.reset();
    } catch (error) {
      this.saveError.set(dbErrorMessage(error));
    } finally {
      this.saving.set(false);
    }
  }
}
