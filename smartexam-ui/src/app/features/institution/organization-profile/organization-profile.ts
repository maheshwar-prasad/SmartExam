import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Organization } from './organization.model';
import { OrganizationService } from './organization.service';

@Component({
  selector: 'app-organization-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './organization-profile.html',
  styleUrl: './organization-profile.scss'
})
export class OrganizationProfile
  implements OnInit, OnDestroy {

  // =========================================================
  // DEPENDENCIES
  // =========================================================

  private readonly organizationService =
    inject(OrganizationService);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // =========================================================
  // COMPONENT STATE
  // =========================================================

  organization: Organization | null = null;

  loading = false;

  saving = false;

  actionLoading = false;

  logoUploading = false;

  editMode = false;


  // =========================================================
  // MESSAGES
  // =========================================================

  errorMessage = '';

  successMessage = '';

  logoError = '';


  // =========================================================
  // LOGO
  // =========================================================

  logoPreviewUrl: string | null = null;


  // =========================================================
  // EDIT FORM
  // =========================================================

  form = {
    name: '',
    code: '',
    email: '',
    mobile: '',
    address: ''
  };


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {
    this.loadOrganization();
  }


  // =========================================================
  // DESTROY
  // =========================================================

  ngOnDestroy(): void {
    this.revokeLogoUrl();
  }


  // =========================================================
  // LOAD ORGANIZATION
  // =========================================================

  loadOrganization(): void {
    this.loading = true;

    this.errorMessage = '';
    this.successMessage = '';

    this.organizationService
      .getOrganizations(0, 20)
      .subscribe({
        next: response => {
          console.log(
            'Organization API response:',
            response
          );

          const organizations =
            response?.content ?? [];

          console.log(
            'Organization content:',
            organizations
          );

          console.log(
            'Organization count:',
            organizations.length
          );

          if (organizations.length === 0) {
            this.organization = null;
            this.loading = false;

            this.cdr.detectChanges();
            return;
          }

          /*
           * Currently selecting the first organization.
           * Later this should be filtered by the logged-in
           * user's organization.
           */
          const firstOrganization =
            organizations[0];

          if (
            firstOrganization.id === null ||
            firstOrganization.id === undefined
          ) {
            this.organization = null;
            this.loading = false;

            this.errorMessage =
              'Organization data is invalid.';

            this.cdr.detectChanges();
            return;
          }

          this.organization =
            firstOrganization;

          this.setFormValues(
            firstOrganization
          );

          this.loading = false;

          this.loadLogo(
            firstOrganization.id
          );

          console.log(
            'Selected organization:',
            this.organization
          );

          console.log(
            'Loading status:',
            this.loading
          );

          this.cdr.detectChanges();
        },

        error: error => {
          console.error(
            'Unable to load organization:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            'Unable to load organization profile.';

          this.cdr.detectChanges();
        }
      });
  }


  // =========================================================
  // SET FORM VALUES
  // =========================================================

  private setFormValues(
    organization: Organization
  ): void {
    this.form = {
      name: organization.name || '',
      code: organization.code || '',
      email: organization.email || '',
      mobile: organization.mobile || '',
      address: organization.address || ''
    };
  }


  // =========================================================
  // ENABLE EDIT MODE
  // =========================================================

  enableEdit(): void {
    if (!this.organization) {
      return;
    }

    /*
     * Keep the organization object.
     * Do not set organization = null here.
     */

    this.setFormValues(
      this.organization
    );

    this.editMode = true;

    this.errorMessage = '';
    this.successMessage = '';
    this.logoError = '';

    console.log(
      'Edit mode enabled:',
      this.editMode
    );

    this.cdr.detectChanges();
  }


  // =========================================================
  // EDIT ORGANIZATION
  // =========================================================

  editOrganization(): void {
    this.enableEdit();
  }


  // =========================================================
  // CANCEL EDIT
  // =========================================================

  cancel(): void {
    this.editMode = false;

    this.errorMessage = '';
    this.successMessage = '';
    this.logoError = '';

    if (this.organization) {
      this.setFormValues(
        this.organization
      );
    }

    this.cdr.detectChanges();
  }


  // =========================================================
  // SAVE ORGANIZATION
  // =========================================================

  save(): void {
    if (
      !this.organization ||
      this.saving
    ) {
      return;
    }

    const name =
      this.form.name.trim();

    const code =
      this.form.code.trim();

    const email =
      this.form.email.trim();

    const mobile =
      this.form.mobile.trim();

    const address =
      this.form.address.trim();

    if (!name) {
      this.errorMessage =
        'Organization name is required.';
      return;
    }

    if (!code) {
      this.errorMessage =
        'Organization code is required.';
      return;
    }

    if (!email) {
      this.errorMessage =
        'Organization email is required.';
      return;
    }

    this.saving = true;
    this.actionLoading = true;

    this.errorMessage = '';
    this.successMessage = '';

    const payload = {
      name,
      code,
      email,
      mobile,
      address
    };

    this.organizationService
      .update(
        this.organization.id,
        payload
      )
      .subscribe({
        next: (
          updatedOrganization: Organization
        ) => {
          this.organization =
            updatedOrganization;

          this.setFormValues(
            updatedOrganization
          );

          this.editMode = false;

          this.saving = false;
          this.actionLoading = false;

          this.successMessage =
            'Organization updated successfully.';

          this.cdr.detectChanges();
        },

        error: error => {
          console.error(
            'Unable to update organization:',
            error
          );

          this.saving = false;
          this.actionLoading = false;

          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            'Unable to update organization.';

          this.cdr.detectChanges();
        }
      });
  }


  // =========================================================
  // CREATE ORGANIZATION
  // =========================================================

  createOrganization(): void {
    this.router.navigate([
      '/institution/profile/new'
    ]);
  }


  // =========================================================
  // ACTIVATE ORGANIZATION
  // =========================================================

  activate(): void {
    if (
      !this.organization ||
      this.actionLoading
    ) {
      return;
    }

    this.saving = true;
    this.actionLoading = true;

    this.errorMessage = '';
    this.successMessage = '';

    this.organizationService
      .activate(
        this.organization.id
      )
      .subscribe({
        next: (
          updatedOrganization: Organization
        ) => {
          this.organization =
            updatedOrganization;

          this.saving = false;
          this.actionLoading = false;

          this.successMessage =
            'Organization activated successfully.';

          this.cdr.detectChanges();
        },

        error: error => {
          console.error(
            'Unable to activate organization:',
            error
          );

          this.saving = false;
          this.actionLoading = false;

          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            'Unable to activate organization.';

          this.cdr.detectChanges();
        }
      });
  }


  // =========================================================
  // DEACTIVATE ORGANIZATION
  // =========================================================

  deactivate(): void {
    if (
      !this.organization ||
      this.actionLoading
    ) {
      return;
    }

    const organizationName =
      this.organization.name ||
      'this organization';

    const confirmed =
      window.confirm(
        `Are you sure you want to deactivate ${organizationName}?`
      );

    if (!confirmed) {
      return;
    }

    this.saving = true;
    this.actionLoading = true;

    this.errorMessage = '';
    this.successMessage = '';

    this.organizationService
      .deactivate(
        this.organization.id
      )
      .subscribe({
        next: (
          updatedOrganization: Organization
        ) => {
          this.organization =
            updatedOrganization;

          this.saving = false;
          this.actionLoading = false;

          this.successMessage =
            'Organization deactivated successfully.';

          this.cdr.detectChanges();
        },

        error: error => {
          console.error(
            'Unable to deactivate organization:',
            error
          );

          this.saving = false;
          this.actionLoading = false;

          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            'Unable to deactivate organization.';

          this.cdr.detectChanges();
        }
      });
  }


  // =========================================================
  // BACKWARD-COMPATIBLE METHODS
  // =========================================================

  activateOrganization(): void {
    this.activate();
  }

  deactivateOrganization(): void {
    this.deactivate();
  }


  // =========================================================
  // LOAD ORGANIZATION LOGO
  // =========================================================

  private loadLogo(
    organizationId: number
  ): void {
    this.revokeLogoUrl();

    this.organizationService
      .getLogo(organizationId)
      .subscribe({
        next: (blob: Blob) => {
          if (
            !blob ||
            blob.size === 0
          ) {
            this.logoPreviewUrl = null;

            this.cdr.detectChanges();
            return;
          }

          this.logoPreviewUrl =
            URL.createObjectURL(blob);

          this.cdr.detectChanges();
        },

        error: error => {
          console.warn(
            'Organization logo not available:',
            error
          );

          this.logoPreviewUrl = null;

          this.cdr.detectChanges();
        }
      });
  }


  // =========================================================
  // SELECT LOGO
  // =========================================================

  onLogoSelected(
    event: Event
  ): void {
    const input =
      event.target as HTMLInputElement;

    const file =
      input.files?.[0];

    if (!file) {
      return;
    }

    this.logoError = '';
    this.successMessage = '';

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
        'Only JPG, PNG or WEBP images are allowed.';

      input.value = '';
      return;
    }

    if (
      file.size > 5 * 1024 * 1024
    ) {
      this.logoError =
        'Logo size must not exceed 5 MB.';

      input.value = '';
      return;
    }

    if (!this.organization) {
      this.logoError =
        'Please create the organization before uploading a logo.';

      input.value = '';
      return;
    }

    this.revokeLogoUrl();

    this.logoPreviewUrl =
      URL.createObjectURL(file);

    this.logoUploading = true;

    this.organizationService
      .uploadLogo(
        this.organization.id,
        file
      )
      .subscribe({
        next: (
          updatedOrganization: Organization
        ) => {
          this.organization =
            updatedOrganization;

          this.logoUploading = false;

          this.successMessage =
            'Organization logo uploaded successfully.';

          input.value = '';

          this.cdr.detectChanges();
        },

        error: error => {
          console.error(
            'Unable to upload organization logo:',
            error
          );

          this.logoUploading = false;

          this.logoError =
            error?.error?.message ||
            error?.message ||
            'Unable to upload organization logo.';

          input.value = '';

          if (this.organization) {
            this.loadLogo(
              this.organization.id
            );
          }

          this.cdr.detectChanges();
        }
      });
  }


  // =========================================================
  // REMOVE LOGO
  // =========================================================

  removeLogo(): void {
    if (
      !this.organization ||
      this.logoUploading
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        'Are you sure you want to remove the organization logo?'
      );

    if (!confirmed) {
      return;
    }

    this.logoUploading = true;

    this.logoError = '';
    this.successMessage = '';

    this.organizationService
      .deleteLogo(
        this.organization.id
      )
      .subscribe({
        next: () => {
          this.logoUploading = false;
          this.logoPreviewUrl = null;

          this.successMessage =
            'Organization logo removed successfully.';

          this.cdr.detectChanges();
        },

        error: error => {
          console.error(
            'Unable to remove organization logo:',
            error
          );

          this.logoUploading = false;

          this.logoError =
            error?.error?.message ||
            error?.message ||
            'Unable to remove organization logo.';

          this.cdr.detectChanges();
        }
      });
  }


  // =========================================================
  // ORGANIZATION INITIALS
  // =========================================================

  getOrganizationInitials(): string {
    const name =
      this.organization?.name?.trim() ||
      this.form.name.trim();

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
  // REVOKE LOGO URL
  // =========================================================

  private revokeLogoUrl(): void {
    if (this.logoPreviewUrl) {
      URL.revokeObjectURL(
        this.logoPreviewUrl
      );

      this.logoPreviewUrl = null;
    }
  }

}
