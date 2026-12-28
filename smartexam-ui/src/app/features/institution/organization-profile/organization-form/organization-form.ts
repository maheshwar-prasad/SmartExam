import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  FormsModule
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  OrganizationCreateRequest,
  OrganizationUpdateRequest
} from '../organization.model';

import {
  OrganizationService
} from '../organization.service';


@Component({
  selector: 'app-organization-form',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule
  ],

  templateUrl: './organization-form.html',
  styleUrl: './organization-form.scss'
})
export class OrganizationForm implements OnInit {

  private readonly organizationService =
    inject(OrganizationService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // =========================================================
  // MODE
  // =========================================================

  isEditMode = false;

  organizationId: number | null = null;


  // =========================================================
  // STATE
  // =========================================================

  loading = false;

  saving = false;

  logoUploading = false;


  errorMessage = '';

  successMessage = '';

  logoError = '';


  // =========================================================
  // LOGO
  // =========================================================

  selectedLogoFile: File | null = null;

  logoPreviewUrl: string | null = null;


  // =========================================================
  // FORM
  // =========================================================

  form: OrganizationCreateRequest = {

    name: '',

    code: '',

    email: '',

    mobile: '',

    address: ''
  };


  // =========================================================
  // ORIGINAL ORGANIZATION
  // =========================================================

  private originalOrganization:
    OrganizationUpdateRequest | null = null;


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    const id =
      this.route.snapshot.paramMap.get('id');


    if (id) {

      const parsedId = Number(id);


      if (
        Number.isNaN(parsedId) ||
        parsedId <= 0
      ) {

        this.errorMessage =
          'Invalid organization ID.';

        return;
      }


      this.isEditMode = true;

      this.organizationId = parsedId;

      this.loadOrganization(parsedId);

      return;
    }


    this.isEditMode = false;

  }


  // =========================================================
  // LOAD ORGANIZATION
  // =========================================================

  private loadOrganization(
    id: number
  ): void {

    this.loading = true;

    this.errorMessage = '';


    this.organizationService
      .getById(id)
      .subscribe({

        next: organization => {

          this.form = {

            name:
              organization.name || '',

            code:
              organization.code || '',

            email:
              organization.email || '',

            mobile:
              organization.mobile || '',

            address:
              organization.address || ''
          };


          this.originalOrganization = {
            ...this.form
          };


          this.loadLogo(id);


          this.loading = false;

          this.cdr.detectChanges();
        },


        error: error => {

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load organization.';

          this.cdr.detectChanges();
        }

      });

  }


  // =========================================================
  // LOGO - FILE SELECT
  // =========================================================

  onLogoSelected(
    event: Event
  ): void {

    const input =
      event.target as HTMLInputElement;


    if (
      !input.files ||
      input.files.length === 0
    ) {

      return;
    }


    const file =
      input.files[0];


    this.logoError = '';


    // -----------------------------------------
    // File type
    // -----------------------------------------

    const allowedTypes = [

      'image/jpeg',

      'image/png',

      'image/webp'
    ];


    if (
      !allowedTypes.includes(
        file.type
      )
    ) {

      this.logoError =
        'Only JPG, PNG and WEBP images are allowed.';

      input.value = '';

      return;
    }


    // -----------------------------------------
    // File size
    // -----------------------------------------

    const maxSize =
      5 * 1024 * 1024;


    if (file.size > maxSize) {

      this.logoError =
        'Logo image must be smaller than 5 MB.';

      input.value = '';

      return;
    }


    // -----------------------------------------
    // Store selected file
    // -----------------------------------------

    this.selectedLogoFile =
      file;


    // -----------------------------------------
    // Preview
    // -----------------------------------------

    if (this.logoPreviewUrl) {

      URL.revokeObjectURL(
        this.logoPreviewUrl
      );
    }


    this.logoPreviewUrl =
      URL.createObjectURL(file);


    this.cdr.detectChanges();

  }


  // =========================================================
  // LOAD EXISTING LOGO
  // =========================================================

  private loadLogo(
    organizationId: number
  ): void {

    this.organizationService
      .getLogo(organizationId)
      .subscribe({

        next: blob => {

          if (this.logoPreviewUrl) {

            URL.revokeObjectURL(
              this.logoPreviewUrl
            );
          }


          this.logoPreviewUrl =
            URL.createObjectURL(blob);


          this.cdr.detectChanges();
        },


        error: () => {

          this.logoPreviewUrl = null;

          this.cdr.detectChanges();
        }

      });

  }


  // =========================================================
  // REMOVE SELECTED LOGO
  // =========================================================

  removeSelectedLogo(): void {

    this.selectedLogoFile = null;

    this.logoError = '';


    if (this.logoPreviewUrl) {

      URL.revokeObjectURL(
        this.logoPreviewUrl
      );

      this.logoPreviewUrl = null;
    }


    this.cdr.detectChanges();

  }


  // =========================================================
  // SAVE
  // =========================================================

  save(): void {

    if (this.saving) {
      return;
    }


    this.errorMessage = '';

    this.successMessage = '';

    this.logoError = '';


    // -----------------------------------------
    // Validation
    // -----------------------------------------

    if (!this.form.name.trim()) {

      this.errorMessage =
        'Organization name is required.';

      return;
    }


    if (!this.form.code.trim()) {

      this.errorMessage =
        'Organization code is required.';

      return;
    }


    if (!this.form.email.trim()) {

      this.errorMessage =
        'Organization email is required.';

      return;
    }


    if (!this.isValidEmail(
      this.form.email
    )) {

      this.errorMessage =
        'Please enter a valid email address.';

      return;
    }


    this.saving = true;


    // =======================================================
    // CREATE
    // =======================================================

    if (!this.isEditMode) {

      this.organizationService
        .create({

          name:
            this.form.name.trim(),

          code:
            this.form.code.trim(),

          email:
            this.form.email.trim(),

          mobile:
            this.form.mobile?.trim(),

          address:
            this.form.address?.trim()
        })
        .subscribe({

          next: organization => {

            // -----------------------------------------------
            // Organization created
            // -----------------------------------------------

            if (!this.selectedLogoFile) {

              this.saving = false;

              this.router.navigate([
                '/institution/profile'
              ]);

              return;
            }


            // -----------------------------------------------
            // Upload logo
            // -----------------------------------------------

            this.uploadLogoAfterCreate(
              organization.id
            );
          },


          error: error => {

            this.saving = false;

            this.errorMessage =
              error?.error?.message ||
              'Unable to create organization.';

            this.cdr.detectChanges();
          }

        });

      return;
    }


    // =======================================================
    // UPDATE
    // =======================================================

    if (!this.organizationId) {

      this.saving = false;

      this.errorMessage =
        'Invalid organization ID.';

      return;
    }


    this.organizationService
      .update(
        this.organizationId,
        {

          name:
            this.form.name.trim(),

          code:
            this.form.code.trim(),

          email:
            this.form.email.trim(),

          mobile:
            this.form.mobile?.trim(),

          address:
            this.form.address?.trim()
        }
      )
      .subscribe({

        next: () => {

          if (this.selectedLogoFile) {

            this.uploadLogoAfterUpdate();

            return;
          }


          this.saving = false;

          this.router.navigate([
            '/institution/profile'
          ]);
        },


        error: error => {

          this.saving = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to update organization.';

          this.cdr.detectChanges();
        }

      });

  }


  // =========================================================
  // UPLOAD LOGO AFTER CREATE
  // =========================================================

  private uploadLogoAfterCreate(
    organizationId: number
  ): void {

    if (!this.selectedLogoFile) {

      this.saving = false;

      this.router.navigate([
        '/institution/profile'
      ]);

      return;
    }


    this.logoUploading = true;


    this.organizationService
      .uploadLogo(
        organizationId,
        this.selectedLogoFile
      )
      .subscribe({

        next: () => {

          this.logoUploading = false;

          this.saving = false;


          this.router.navigate([
            '/institution/profile'
          ]);
        },


        error: error => {

          this.logoUploading = false;

          this.saving = false;


          this.errorMessage =
            'Organization was created, but the logo upload failed. ' +
            (
              error?.error?.message ||
              'Please upload the logo again from Organization Profile.'
            );


          this.cdr.detectChanges();
        }

      });

  }


  // =========================================================
  // UPLOAD LOGO AFTER UPDATE
  // =========================================================

  private uploadLogoAfterUpdate(): void {

    if (
      !this.organizationId ||
      !this.selectedLogoFile
    ) {

      this.saving = false;

      this.router.navigate([
        '/institution/profile'
      ]);

      return;
    }


    this.logoUploading = true;


    this.organizationService
      .uploadLogo(
        this.organizationId,
        this.selectedLogoFile
      )
      .subscribe({

        next: () => {

          this.logoUploading = false;

          this.saving = false;


          this.router.navigate([
            '/institution/profile'
          ]);
        },


        error: error => {

          this.logoUploading = false;

          this.saving = false;


          this.errorMessage =
            error?.error?.message ||
            'Organization updated, but logo upload failed.';

          this.cdr.detectChanges();
        }

      });

  }


  // =========================================================
  // CANCEL
  // =========================================================

  cancel(): void {

    this.router.navigate([
      '/institution/profile'
    ]);

  }


  // =========================================================
  // EMAIL VALIDATION
  // =========================================================

  private isValidEmail(
    email: string
  ): boolean {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      .test(email.trim());

  }


  // =========================================================
  // INITIALS
  // =========================================================

  getOrganizationInitials(): string {

    const name =
      this.form.name?.trim();


    if (!name) {
      return 'OR';
    }


    const words =
      name.split(/\s+/);


    if (words.length === 1) {

      return words[0]
        .substring(0, 2)
        .toUpperCase();
    }


    return (
      words[0].charAt(0) +
      words[1].charAt(0)
    ).toUpperCase();

  }


  // =========================================================
  // PAGE TITLE
  // =========================================================

  get pageTitle(): string {

    return this.isEditMode
      ? 'Edit Organization'
      : 'Create Organization';

  }


  // =========================================================
  // PAGE DESCRIPTION
  // =========================================================

  get pageDescription(): string {

    return this.isEditMode

      ? 'Update your organization information and logo.'

      : 'Create a school, college or organization in SmartExam.';

  }

}
