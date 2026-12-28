import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Recipe } from '../../models/recipe';

// 9. One recipe in the list
@Component({
  selector: 'app-recipe-card',
  imports: [RouterLink],
  templateUrl: './recipe-card.html'
})
export class RecipeCard {
  // Data from parent
  readonly recipe = input.required<Recipe>();
  readonly categoryName = input.required<string>();
}
