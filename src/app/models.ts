// 8. Data types

// categories/{id}
export interface Category {
  id: string;
  name: string;
}

// recipes/{id}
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

// comments/{recipeId}/{id} (2. one recipe, many comments)
export interface RecipeComment {
  id: string;
  text: string;
  authorId: string;
  authorName: string;
  createdAt: number;
}

// Logged-in user
export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
}
