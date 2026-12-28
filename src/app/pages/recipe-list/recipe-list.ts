import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RecipeCard } from '../../components/recipe-card/recipe-card';
import { Category } from '../../models/category';
import { Recipe } from '../../models/recipe';
import { RecipeService, dbErrorMessage } from '../../recipe.service';

// 7. Recipe list page
@Component({
  selector: 'app-recipe-list-page',
  imports: [FormsModule, RouterLink, RecipeCard],
  templateUrl: './recipe-list.html'
})
export class RecipeListPage {
  private readonly recipeService = inject(RecipeService);

  protected readonly recipes = signal<Recipe[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  // 12. Search and filter
  protected readonly search = signal('');
  protected readonly categoryFilter = signal('');

  // 9. Category id to name
  protected readonly categoryNames = computed(
    () => new Map(this.categories().map(category => [category.id, category.name]))
  );

  // 12. Filtered list, newest first
  protected readonly filteredRecipes = computed(() => {
    const search = this.search().trim().toLowerCase();
    const categoryId = this.categoryFilter();

    return this.recipes()
      .filter(recipe => recipe.title.toLowerCase().includes(search))
      .filter(recipe => !categoryId || recipe.categoryId === categoryId)
      .sort((a, b) => b.createdAt - a.createdAt);
  });

  constructor() {
    // Realtime recipes
    this.recipeService.watchRecipes()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: recipes => {
          this.recipes.set(recipes);
          this.loading.set(false);
        },
        error: error => {
          this.error.set(dbErrorMessage(error));
          this.loading.set(false);
        }
      });

    this.recipeService.watchCategories()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: categories => this.categories.set(categories),
        error: error => this.error.set(dbErrorMessage(error))
      });
  }
}
