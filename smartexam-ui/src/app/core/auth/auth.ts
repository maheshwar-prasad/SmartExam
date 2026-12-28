import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  LoginRequest,
  LoginResponse
} from '../models/login.model';


export interface LoggedInUser {
  userId: number;
  organizationId: number | null;
  username: string;
  firstName: string;
  lastName: string;
  role: string;
}


export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken?: string;
  organizationId?: number | null;
}
export interface RegisterRequest {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    mobile: string;
    organizationId: number;
  }

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);


  private readonly apiUrl = `${environment.apiUrl}/api/v1/auth`;


  private readonly accessTokenKey =
    'smartexam_access_token';


  private readonly refreshTokenKey =
    'smartexam_refresh_token';


  private readonly userKey =
    'smartexam_user';


  // =========================================================
  // LOGIN
  // =========================================================

  login(
    request: LoginRequest
  ): Observable<LoginResponse> {

    return this.http
      .post<LoginResponse>(
        `${this.apiUrl}/login`,
        request
      )
      .pipe(

        tap(response => {

          console.log('LOGIN RESPONSE:', response);


          // -----------------------------------------------
          // Store access token
          // -----------------------------------------------

          localStorage.setItem(
            this.accessTokenKey,
            response.accessToken
          );


          // -----------------------------------------------
          // Store refresh token
          // -----------------------------------------------

          localStorage.setItem(
            this.refreshTokenKey,
            response.refreshToken
          );


          // -----------------------------------------------
          // Store logged-in user
          // -----------------------------------------------

         const user: LoggedInUser = {
           userId: response.userId,
           organizationId: response.organizationId ?? null,
           username: response.username,
           firstName: response.firstName,
           lastName: response.lastName,
           role: response.role
         };


          localStorage.setItem(
            this.userKey,
            JSON.stringify(user)
          );


          console.log(
            'USER STORED:',
            user
          );

        })
      );
  }


  // =========================================================
  // REFRESH TOKEN
  // =========================================================

  refreshToken(): Observable<RefreshTokenResponse> {

    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      throw new Error('Refresh token is not available');
    }

    return this.http
      .post<RefreshTokenResponse>(
        `${this.apiUrl}/refresh-token`,
        { refreshToken }
      )
      .pipe(
        tap(response => {

          // Update access token
          localStorage.setItem(
            this.accessTokenKey,
            response.accessToken
          );

          // Update refresh token
          if (response.refreshToken) {
            localStorage.setItem(
              this.refreshTokenKey,
              response.refreshToken
            );
          }

          // Update organization context
          const currentUser = this.getUser();

          if (currentUser) {

            const updatedUser: LoggedInUser = {
              ...currentUser,
              organizationId:
                response.organizationId !== undefined
                  ? response.organizationId
                  : currentUser.organizationId
            };

            localStorage.setItem(
              this.userKey,
              JSON.stringify(updatedUser)
            );
          }

        })
      );
  }



  // =========================================================
  // LOGOUT
  // =========================================================

  logout(): void {

    localStorage.removeItem(
      this.accessTokenKey
    );

    localStorage.removeItem(
      this.refreshTokenKey
    );

    localStorage.removeItem(
      this.userKey
    );
  }


  // =========================================================
  // ACCESS TOKEN
  // =========================================================

  getAccessToken(): string | null {

    return localStorage.getItem(
      this.accessTokenKey
    );
  }


  // =========================================================
  // REFRESH TOKEN
  // =========================================================

  getRefreshToken(): string | null {

    return localStorage.getItem(
      this.refreshTokenKey
    );
  }


  // =========================================================
  // CURRENT USER
  // =========================================================

  getUser(): LoggedInUser | null {

    const user =
      localStorage.getItem(
        this.userKey
      );


    if (!user) {

      return null;
    }


    try {

      return JSON.parse(
        user
      ) as LoggedInUser;

    } catch {

      localStorage.removeItem(
        this.userKey
      );

      return null;
    }
  }


  // =========================================================
  // ROLE
  // =========================================================

  getRole(): string | null {

    return this.getUser()?.role ?? null;
  }


  // =========================================================
  // AUTHENTICATED
  // =========================================================

  isAuthenticated(): boolean {

    return !!this.getAccessToken();
  }

  register(request: RegisterRequest) {
    return this.http.post(
      `${this.apiUrl}/register`,
      request
    );
  }
}
