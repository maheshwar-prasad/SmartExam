import {
  ChangeDetectorRef,
  Component,
  inject
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/auth/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {

  // =========================================================
  // DEPENDENCIES
  // =========================================================

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);


  // =========================================================
  // FORM DATA
  // =========================================================

  email = '';
  password = '';


  // =========================================================
  // UI STATE
  // =========================================================

  showPassword = false;

  loading = false;

  errorMessage = '';


  // =========================================================
  // LOGIN
  // =========================================================

  login(): void {

    // Clear previous error
    this.errorMessage = '';


    // ---------------------------------------------------------
    // Validate email
    // ---------------------------------------------------------

    if (!this.email.trim()) {

      this.errorMessage =
        'Please enter your email address.';

      this.cdr.detectChanges();

      return;
    }


    // ---------------------------------------------------------
    // Validate password
    // ---------------------------------------------------------

    if (!this.password) {

      this.errorMessage =
        'Please enter your password.';

      this.cdr.detectChanges();

      return;
    }


    // ---------------------------------------------------------
    // Prevent multiple login requests
    // ---------------------------------------------------------

    if (this.loading) {
      return;
    }


    // ---------------------------------------------------------
    // Start loading
    // ---------------------------------------------------------

    this.loading = true;

    this.cdr.detectChanges();


    console.log('Calling backend...');

    console.log({
      email: this.email.trim()
    });


    // =========================================================
    // CALL BACKEND
    // =========================================================

    this.authService.login({
      email: this.email.trim(),
      password: this.password
    }).subscribe({

      // =======================================================
      // SUCCESS
      // =======================================================

      next: (response) => {

        console.log(
          'LOGIN SUCCESS:',
          response
        );


        // Login completed
        this.loading = false;

        // Clear any previous error
        this.errorMessage = '';


        // Update UI
        this.cdr.detectChanges();


        // -----------------------------------------------------
        // Navigate to dashboard ONLY after successful login
        // -----------------------------------------------------

        this.router.navigate(['/dashboard']);
      },


      // =======================================================
      // ERROR
      // =======================================================

      error: (error) => {

        console.error(
          'LOGIN ERROR:',
          error
        );


        // Login completed
        this.loading = false;


        // -----------------------------------------------------
        // HTTP 400 - Bad Request
        // -----------------------------------------------------

        if (error?.status === 400) {
          this.errorMessage =
            'Invalid login request. Please check your email and password.';
        }


        // -----------------------------------------------------
        // HTTP 401 - Unauthorized
        // -----------------------------------------------------

        else if (error?.status === 401) {

          this.errorMessage =
            'Invalid email or password.';
        }


        // -----------------------------------------------------
        // HTTP 403 - Forbidden
        // -----------------------------------------------------

        else if (error?.status === 403) {

          this.errorMessage =
            'You are not authorized to access this application.';
        }


        // -----------------------------------------------------
        // HTTP 404
        // -----------------------------------------------------

        else if (error?.status === 404) {

          this.errorMessage =
            'Login service was not found.';
        }


        // -----------------------------------------------------
        // HTTP 409 - Conflict
        // -----------------------------------------------------

        else if (error?.status === 409) {

          this.errorMessage =
            this.extractErrorMessage(error) ||
            'Unable to complete login request.';
        }


        // -----------------------------------------------------
        // HTTP 429 - Too Many Requests
        // -----------------------------------------------------

        else if (error?.status === 429) {

          this.errorMessage =
            'Too many login attempts. Please try again later.';
        }


        // -----------------------------------------------------
        // HTTP 500
        // -----------------------------------------------------

        else if (error?.status >= 500) {

          this.errorMessage =
            'Server error. Please try again later.';
        }


        // -----------------------------------------------------
        // Status 0
        //
        // Usually:
        // - Backend is down
        // - CORS issue
        // - Network issue
        // -----------------------------------------------------

        else if (error?.status === 0) {

          this.errorMessage =
            'Unable to connect to the server. Please check that the server is running.';
        }


        // -----------------------------------------------------
        // Other errors
        // -----------------------------------------------------

        else {

          this.errorMessage =
            this.extractErrorMessage(error) ||
            'Login failed. Please try again.';
        }


        // -----------------------------------------------------
        // Debug
        // -----------------------------------------------------

        console.log(
          'ERROR MESSAGE:',
          this.errorMessage
        );

        console.log(
          'LOADING:',
          this.loading
        );


        // -----------------------------------------------------
        // IMPORTANT
        //
        // Force Angular to update:
        // - error message
        // - button
        // - loading state
        // -----------------------------------------------------

        this.cdr.detectChanges();


        // -----------------------------------------------------
        // IMPORTANT:
        // DO NOT navigate to dashboard here.
        // -----------------------------------------------------
      }

    });
  }


  // =========================================================
  // PASSWORD VISIBILITY
  // =========================================================

  togglePassword(): void {

    this.showPassword =
      !this.showPassword;
  }


  // =========================================================
  // CREATE ACCOUNT
  // =========================================================

  createAccount(): void {

    console.log(
      'Create Account clicked'
    );

    // Later:
     this.router.navigate(['/register']);
  }


  // =========================================================
  // FORGOT PASSWORD
  // =========================================================

  forgotPassword(): void {

    console.log(
      'Forgot Password clicked'
    );

    // Later:
    // this.router.navigate(['/forgot-password']);
  }


  // =========================================================
  // SOCIAL LOGIN
  // =========================================================

  socialLogin(provider: string): void {

    console.log(
      `${provider} login clicked`
    );

    // OAuth integration will be implemented later.
  }


  // =========================================================
  // EXTRACT BACKEND ERROR MESSAGE
  // =========================================================

  private extractErrorMessage(
    error: any
  ): string | null {

    if (!error) {
      return null;
    }


    // ---------------------------------------------------------
    // Spring Boot:
    //
    // {
    //   "message": "Invalid credentials"
    // }
    // ---------------------------------------------------------

    if (
      typeof error.error?.message === 'string' &&
      error.error.message.trim()
    ) {

      return error.error.message.trim();
    }


    // ---------------------------------------------------------
    // Spring Boot:
    //
    // {
    //   "error": "Invalid credentials"
    // }
    // ---------------------------------------------------------

    if (
      typeof error.error?.error === 'string' &&
      error.error.error.trim()
    ) {

      return error.error.error.trim();
    }


    // ---------------------------------------------------------
    // Detail:
    //
    // {
    //   "detail": "Invalid credentials"
    // }
    // ---------------------------------------------------------

    if (
      typeof error.error?.detail === 'string' &&
      error.error.detail.trim()
    ) {

      return error.error.detail.trim();
    }


    // ---------------------------------------------------------
    // Plain text response
    // ---------------------------------------------------------

    if (
      typeof error.error === 'string' &&
      error.error.trim()
    ) {

      return error.error.trim();
    }


    // ---------------------------------------------------------
    // HttpErrorResponse message
    // ---------------------------------------------------------

    if (
      typeof error.message === 'string' &&
      error.message.trim()
    ) {

      return error.message.trim();
    }


    return null;
  }
}
