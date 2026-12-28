import {
  HttpErrorResponse,
  HttpInterceptorFn
} from '@angular/common/http';

import { inject } from '@angular/core';

import {
  catchError,
  switchMap,
  throwError
} from 'rxjs';

import { Router } from '@angular/router';

import { AuthService } from '../auth/auth';


export const authInterceptor: HttpInterceptorFn =
  (req, next) => {

    const authService =
      inject(AuthService);

    const router =
      inject(Router);

    const token =
      authService.getAccessToken();


    // =====================================================
    // AUTHENTICATION APIs
    // Do NOT attach JWT to these endpoints
    // =====================================================

    const isAuthRequest =
      req.url.includes('/api/v1/auth/login') ||
      req.url.includes('/api/v1/auth/register') ||
      req.url.includes('/api/v1/auth/refresh-token') ||
      req.url.includes('/api/v1/auth/forgot-password') ||
      req.url.includes('/api/v1/auth/verify-otp') ||
      req.url.includes('/api/v1/auth/reset-password');


    if (isAuthRequest || !token) {

      return next(req);

    }


    // =====================================================
    // ATTACH ACCESS TOKEN
    // =====================================================

    const authRequest =
      req.clone({
        setHeaders: {
          Authorization:
            `Bearer ${token}`
        }
      });


    return next(authRequest).pipe(

      catchError(
        (error: HttpErrorResponse) => {


          // =================================================
          // ONLY HANDLE 401
          // =================================================

          if (error.status !== 401) {

            return throwError(
              () => error
            );

          }


          // =================================================
          // GET REFRESH TOKEN
          // =================================================

          const refreshToken =
            authService.getRefreshToken();


          if (!refreshToken) {

            authService.logout();

            router.navigate([
              '/login'
            ]);

            return throwError(
              () => error
            );

          }


          // =================================================
          // REFRESH ACCESS TOKEN
          // =================================================

          return authService
            .refreshToken()

            .pipe(

              switchMap(() => {

                const newToken =
                  authService.getAccessToken();


                // ---------------------------------------------
                // Refresh failed / no new token
                // ---------------------------------------------

                if (!newToken) {

                  authService.logout();

                  router.navigate([
                    '/login'
                  ]);

                  return throwError(
                    () => error
                  );

                }


                // =============================================
                // RETRY ORIGINAL REQUEST
                // =============================================

                const retryRequest =
                  req.clone({
                    setHeaders: {
                      Authorization:
                        `Bearer ${newToken}`
                    }
                  });


                return next(
                  retryRequest
                );

              }),


              // =================================================
              // REFRESH TOKEN FAILED
              // =================================================

              catchError(
                refreshError => {

                  console.error(
                    'Refresh token failed:',
                    refreshError
                  );


                  authService.logout();

                  router.navigate([
                    '/login'
                  ]);


                  return throwError(
                    () => refreshError
                  );

                }
              )

            );

        }
      )

    );

  };
