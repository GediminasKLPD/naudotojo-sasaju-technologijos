import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { LoginPage } from './pages/login/login';
import { RecipeDetailPage } from './pages/recipe-detail/recipe-detail';
import { RecipeFormPage } from './pages/recipe-form/recipe-form';
import { RecipeListPage } from './pages/recipe-list/recipe-list';
import { RegisterPage } from './pages/register/register';

// 7. Pages
export const routes: Routes = [
  { path: 'login', component: LoginPage },
  { path: 'register', component: RegisterPage },
  // 7. Protected pages
  { path: 'recipes', component: RecipeListPage, canActivate: [authGuard] },
  { path: 'recipes/new', component: RecipeFormPage, canActivate: [authGuard] },
  { path: 'recipes/:id', component: RecipeDetailPage, canActivate: [authGuard] },
  { path: 'recipes/:id/edit', component: RecipeFormPage, canActivate: [authGuard] },
  { path: '', redirectTo: 'recipes', pathMatch: 'full' },
  { path: '**', redirectTo: 'recipes' }
];
