import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services';
import { environment } from '../../environments/environment';

const SESSION_STORAGE_KEY = 'kanban_auth_session';

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  if (!req.url.startsWith(environment.authApiBaseUrl)) {
    return next(req);
  }

  if (req.url.endsWith('/refresh')) {
    return next(req.clone({ withCredentials: true }));
  }

  const rawSession = localStorage.getItem(SESSION_STORAGE_KEY);
  const withCredentialsRequest = req.clone({ withCredentials: true });

  let authRequest = withCredentialsRequest;

  try {
    if (rawSession) {
      const session = JSON.parse(rawSession) as { token?: string };
      if (session.token) {
        authRequest = withCredentialsRequest.clone({
          setHeaders: {
            Authorization: `Bearer ${session.token}`
          }
        });
      }
    }
  } catch {
    authRequest = withCredentialsRequest;
  }

  return next(authRequest).pipe(
    catchError((error) => {
      if (error.status !== 401 || req.url.endsWith('/login') || req.url.endsWith('/signup') || req.url.endsWith('/logout')) {
        return throwError(() => error);
      }

      return from(authService.refreshSession()).pipe(
        switchMap((refreshed) => {
          if (!refreshed) {
            return throwError(() => error);
          }

          const latestRawSession = localStorage.getItem(SESSION_STORAGE_KEY);
          if (!latestRawSession) {
            return throwError(() => error);
          }

          const latestSession = JSON.parse(latestRawSession) as { token?: string };
          if (!latestSession.token) {
            return throwError(() => error);
          }

          const retryRequest = withCredentialsRequest.clone({
            setHeaders: {
              Authorization: `Bearer ${latestSession.token}`
            }
          });

          return next(retryRequest);
        })
      );
    })
  );
};
