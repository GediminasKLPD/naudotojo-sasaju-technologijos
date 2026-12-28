import { Injectable, inject } from '@angular/core';
import { DataSnapshot, get, onValue, push, ref, set, update } from 'firebase/database';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { db } from './firebase';
import { AppUser } from './models/app-user';
import { Category } from './models/category';
import { Recipe, RecipeInput } from './models/recipe';
import { RecipeComment } from './models/recipe-comment';

// 8. Firebase data service
@Injectable({ providedIn: 'root' })
export class RecipeService {
  private readonly authService = inject(AuthService);

  // Live categories
  watchCategories(): Observable<Category[]> {
    return listenList<Category>('categories');
  }

  // Live recipes (realtime)
  watchRecipes(): Observable<Recipe[]> {
    return listenList<Recipe>('recipes');
  }

  // Live single recipe
  watchRecipe(id: string): Observable<Recipe | null> {
    return listen(`recipes/${id}`, snap => (snap.exists() ? { id, ...snap.val() } : null));
  }

  // One-time read (edit form)
  async getRecipe(id: string): Promise<Recipe | null> {
    const snap = await get(ref(db, `recipes/${id}`));
    return snap.exists() ? { id, ...snap.val() } : null;
  }

  // 10. Create
  async createRecipe(input: RecipeInput): Promise<string> {
    const user = this.currentUser();
    const newRef = push(ref(db, 'recipes')); // 1. Unique key
    await set(newRef, {
      ...input,
      ownerId: user.uid, // 5. Owner = creator UID
      ownerName: user.displayName,
      createdAt: Date.now()
    });
    return newRef.key!;
  }

  // 10. Update
  updateRecipe(id: string, input: RecipeInput): Promise<void> {
    return update(ref(db, `recipes/${id}`), input);
  }

  // 10. Delete (with its comments)
  deleteRecipe(id: string): Promise<void> {
    return update(ref(db), { [`recipes/${id}`]: null, [`comments/${id}`]: null });
  }

  // 9. Live comments of a recipe
  watchComments(recipeId: string): Observable<RecipeComment[]> {
    return listenList<RecipeComment>(`comments/${recipeId}`);
  }

  // Add comment
  async addComment(recipeId: string, text: string): Promise<void> {
    const user = this.currentUser();
    await push(ref(db, `comments/${recipeId}`), {
      text,
      authorId: user.uid,
      authorName: user.displayName,
      createdAt: Date.now()
    });
  }

  private currentUser(): AppUser {
    const user = this.authService.user();
    if (!user) {
      throw new Error('Not logged in');
    }
    return user;
  }
}

// Realtime listener as Observable
function listen<T>(path: string, read: (snap: DataSnapshot) => T): Observable<T> {
  return new Observable<T>(subscriber =>
    onValue(ref(db, path), snap => subscriber.next(read(snap)), error => subscriber.error(error))
  );
}

// Firebase object (keyed by id) to array
function listenList<T>(path: string): Observable<T[]> {
  return listen(path, snap =>
    Object.entries(snap.val() ?? {}).map(([id, value]) => ({ id, ...(value as object) }) as T)
  );
}

// Readable database errors
export function dbErrorMessage(error: unknown): string {
  if (/permission.denied/i.test(String((error as Error)?.message ?? error))) {
    return "You don't have permission to do this.";
  }
  return 'Something went wrong with the database. Please try again.';
}
