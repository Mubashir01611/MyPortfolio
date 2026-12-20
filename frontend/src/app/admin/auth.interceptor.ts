import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

const ADMIN_API = `${environment.apiUrl}/api/admin/`;
const LOGIN_URL = `${ADMIN_API}login`;

/**
 * Attaches "Authorization: Bearer <token>" to admin API calls only (never to other hosts), and sends the
 * user back to the login page if the API says the token is no longer accepted.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const isAdminCall = request.url.startsWith(ADMIN_API) && request.url !== LOGIN_URL;
  const token = auth.token;

  const outgoing = isAdminCall && token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request;

  return next(outgoing).pipe(
    catchError((error: unknown) => {
      if (isAdminCall && error instanceof HttpErrorResponse && error.status === 401) {
        auth.logout();
        void router.navigate(['/admin/login']);
      }
      return throwError(() => error);
    }),
  );
};
