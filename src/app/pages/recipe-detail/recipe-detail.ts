import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth.service';
import { Button } from '../../components/button/button';
import { CommentSection } from '../../components/comment-section/comment-section';
import { Category } from '../../models/category';
import { Recipe } from '../../models/recipe';
import { RecipeService, dbErrorMessage } from '../../recipe.service';

// 7. Single recipe page
@Component({
  selector: 'app-recipe-detail-page',
  imports: [DatePipe, RouterLink, Button, CommentSection],
  templateUrl: './recipe-detail.html'
})
export class RecipeDetailPage {
  private readonly recipeService = inject(RecipeService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id')!;

  protected readonly recipe = signal<Recipe | null>(null);
  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(true);
  protected readonly deleting = signal(false);
  protected readonly error = signal<string | null>(null);

  // 9. Readable category name
  protected readonly categoryName = computed(
    () => this.categories().find(category => category.id === this.recipe()?.categoryId)?.name ?? 'Unknown category'
  );

  // 5. Only owner can edit
  protected readonly isOwner = computed(() => this.recipe()?.ownerId === this.authService.user()?.uid);

  constructor() {
    // Realtime recipe
    this.recipeService.watchRecipe(this.id)
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: recipe => {
          this.recipe.set(recipe);
          this.loading.set(false);
        },
        error: error => {
          this.error.set(dbErrorMessage(error));
          this.loading.set(false);
        }
      });

    this.recipeService.watchCategories()
      .pipe(takeUntilDestroyed())
      .subscribe({ next: categories => this.categories.set(categories) });
  }

  // 10. Delete with confirmation
  protected async delete(): Promise<void> {
    const recipe = this.recipe();
    if (!recipe || !confirm(`Delete "${recipe.title}"? This cannot be undone.`)) {
      return;
    }

    this.deleting.set(true);
    this.error.set(null);

    try {
      await this.recipeService.deleteRecipe(recipe.id);
      await this.router.navigate(['/recipes']);
    } catch (error) {
      this.error.set(dbErrorMessage(error));
      this.deleting.set(false);
    }
  }
}
