import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import {
  FormsModule,
  NgForm
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  ParentGuardian,
  ParentGuardianRequest
} from './parent-guardian.model';

import {
  ParentGuardianService
} from './parent-guardian.service';

@Component({
  selector: 'app-parent-guardian-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './parent-guardian-form.html',
  styleUrl: './parent-guardian-form.scss'
})
export class ParentGuardianForm implements OnInit {

  private readonly service =
    inject(ParentGuardianService);

  private readonly router =
    inject(Router);

  private readonly route =
    inject(ActivatedRoute);

  private readonly cdr =
    inject(ChangeDetectorRef);

  // =========================================================
  // State
  // =========================================================

  parentGuardian: ParentGuardian | null = null;

  parentGuardianId: number | null = null;

  isEditMode = false;

  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';

  // =========================================================
  // Form
  // =========================================================

  form: ParentGuardianRequest = {
    firstName: '',
    lastName: '',
    mobile: '',
    alternateMobile: '',
    email: '',
    occupation: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  };

  // =========================================================
  // Lifecycle
  // =========================================================

  ngOnInit(): void {

    const id =
      this.route.snapshot.paramMap.get('id');

    if (id) {

      this.parentGuardianId =
        Number(id);

      this.isEditMode = true;

      this.loadParentGuardian();

    }
  }

  // =========================================================
  // Load
  // =========================================================

  private loadParentGuardian(): void {

    if (!this.parentGuardianId) {
      return;
    }

    this.loading = true;

    this.errorMessage = '';

    this.service
      .getParentGuardian(
        this.parentGuardianId
      )
      .subscribe({

        next: (response) => {

          this.parentGuardian = response;

          this.form = {
            firstName:
              response.firstName ?? '',

            lastName:
              response.lastName ?? '',

            mobile:
              response.mobile ?? '',

            alternateMobile:
              response.alternateMobile ?? '',

            email:
              response.email ?? '',

            occupation:
              response.occupation ?? '',

            address:
              response.address ?? '',

            city:
              response.city ?? '',

            state:
              response.state ?? '',

            pincode:
              response.pincode ?? ''
          };

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load parent/guardian',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to load parent/guardian.';

          this.cdr.detectChanges();
        }
      });
  }

  // =========================================================
  // Save
  // =========================================================

  save(formRef: NgForm): void {

    if (formRef.invalid) {

      formRef.control.markAllAsTouched();

      return;
    }

    this.saving = true;

    this.errorMessage = '';

    this.successMessage = '';

    const request: ParentGuardianRequest = {
      firstName:
        this.form.firstName.trim(),

      lastName:
        this.normalize(
          this.form.lastName
        ),

      mobile:
        this.normalize(
          this.form.mobile
        ),

      alternateMobile:
        this.normalize(
          this.form.alternateMobile
        ),

      email:
        this.normalize(
          this.form.email
        ),

      occupation:
        this.normalize(
          this.form.occupation
        ),

      address:
        this.normalize(
          this.form.address
        ),

      city:
        this.normalize(
          this.form.city
        ),

      state:
        this.normalize(
          this.form.state
        ),

      pincode:
        this.normalize(
          this.form.pincode
        )
    };

    const request$ =
      this.isEditMode && this.parentGuardianId
        ? this.service.updateParentGuardian(
            this.parentGuardianId,
            request
          )
        : this.service.createParentGuardian(
            request
          );

    request$.subscribe({

      next: (response) => {

        this.parentGuardian =
          response;

        this.saving = false;

        this.successMessage =
          this.isEditMode
            ? 'Parent / Guardian updated successfully.'
            : 'Parent / Guardian created successfully.';

        this.cdr.detectChanges();

        setTimeout(() => {

          this.router.navigate([
            '/parent-guardians'
          ]);

        }, 700);
      },

      error: (error) => {

        console.error(
          'Failed to save parent/guardian',
          error
        );

        this.saving = false;

        this.errorMessage =
          error?.error?.message ??
          'Unable to save parent/guardian.';

        this.cdr.detectChanges();
      }
    });
  }

  // =========================================================
  // Cancel
  // =========================================================

  cancel(): void {

    this.router.navigate([
      '/parent-guardians'
    ]);
  }

  // =========================================================
  // Helper
  // =========================================================

  private normalize(
    value?: string
  ): string | undefined {

    if (!value) {
      return undefined;
    }

    const trimmed =
      value.trim();

    return trimmed || undefined;
  }
}
