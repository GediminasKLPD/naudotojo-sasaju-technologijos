import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { FIREBASE_URL } from './firebase';

// Firebase Realtime Database expects the logged-in user's ID token as the "auth" query parameter.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).user()?.token;

  if (!token || !req.url.startsWith(FIREBASE_URL)) {
    return next(req);
  }

  return next(req.clone({ setParams: { auth: token } }));
};
