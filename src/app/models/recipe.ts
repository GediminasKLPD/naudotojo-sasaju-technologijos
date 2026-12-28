// 8. Recipe type: recipes/{id}
export interface Recipe {
  id: string;
  title: string;
  description: string;
  categoryId: string; // 2. Link to category
  prepMinutes: number;
  ownerId: string; // 5. Creator's UID
  ownerName: string;
  createdAt: number;
}

// Fields the user fills in the recipe form
export type RecipeInput = Pick<Recipe, 'title' | 'description' | 'categoryId' | 'prepMinutes'>;
