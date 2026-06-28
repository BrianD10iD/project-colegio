import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

const TOKEN_KEY = 'colegio_token';
const USER_KEY = 'colegio_user';

function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function isApiRequest(url: string): boolean {
  return url.startsWith(environment.apiUrl) || url.startsWith('/api/');
}

function shouldForceLogin(err: HttpErrorResponse, url: string): boolean {
  if (!isApiRequest(url) || url.includes('/api/auth/login')) {
    return false;
  }
  return err.status === 401;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token = localStorage.getItem(TOKEN_KEY);
  const isApi = isApiRequest(req.url);

  let outgoing = req;
  if (token && isApi && !req.url.includes('/api/auth/login')) {
    outgoing = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(outgoing).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && shouldForceLogin(err, req.url)) {
        clearSession();
        void router.navigate(['/login']);
      }
      return throwError(() => err);
    })
  );
};
