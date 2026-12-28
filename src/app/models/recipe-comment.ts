// 8. Comment type: comments/{recipeId}/{id} (2. one recipe, many comments)
export interface RecipeComment {
  id: string;
  text: string;
  authorId: string;
  authorName: string;
  createdAt: number;
}
