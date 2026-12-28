import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth.service';
import { Button } from '../../components/button/button';
import { FormInput } from '../../components/form-input/form-input';
import { showError } from '../../form-utils';
import { Category } from '../../models/category';
import { RecipeInput } from '../../models/recipe';
import { RecipeService, dbErrorMessage } from '../../recipe.service';

// 10. Create / edit recipe page
@Component({
  selector: 'app-recipe-form-page',
  imports: [ReactiveFormsModule, RouterLink, Button, FormInput],
  templateUrl: './recipe-form.html'
})
export class RecipeFormPage {
  private readonly recipeService = inject(RecipeService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // Edit mode if URL has id
  protected readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');

  protected readonly showError = showError;
  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(this.id !== null);
  protected readonly saving = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saveError = signal<string | null>(null);

  // 11. Validation
  protected readonly form = inject(FormBuilder).nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
    categoryId: ['', Validators.required], // 10. Related record
    prepMinutes: [null as number | null, [Validators.required, Validators.min(1), Validators.max(1440), Validators.pattern(/^\d+$/)]]
  });

  constructor() {
    // Categories for dropdown
    this.recipeService.watchCategories()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: categories => this.categories.set(categories),
        error: error => this.loadError.set(dbErrorMessage(error))
      });

    if (this.id) {
      this.loadRecipe(this.id);
    }
  }

  // Fill form for editing
  private async loadRecipe(id: string): Promise<void> {
    try {
      const recipe = await this.recipeService.getRecipe(id);

      if (!recipe) {
        this.loadError.set("This recipe doesn't exist or was deleted.");
      } else if (recipe.ownerId !== this.authService.user()?.uid) {
        this.loadError.set('You can only edit your own recipes.'); // 5. Owner only
      } else {
        this.form.patchValue(recipe);
      }
    } catch (error) {
      this.loadError.set(dbErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  // 10. Save (create or update)
  protected async save(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const input: RecipeInput = {
      title: value.title.trim(),
      description: value.description.trim(),
      categoryId: value.categoryId,
      prepMinutes: Number(value.prepMinutes)
    };

    this.saving.set(true);
    this.saveError.set(null);

    try {
      let id = this.id;
      if (id) {
        await this.recipeService.updateRecipe(id, input);
      } else {
        id = await this.recipeService.createRecipe(input);
      }
      await this.router.navigate(['/recipes', id]);
    } catch (error) {
      this.saveError.set(dbErrorMessage(error));
    } finally {
      this.saving.set(false);
    }
  }
}
