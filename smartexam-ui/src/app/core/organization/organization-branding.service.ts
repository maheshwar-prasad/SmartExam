
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, forkJoin, of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';

import { AuthService } from '../auth/auth';

import { OrganizationService } from
  '../../features/institution/organization-profile/organization.service';

import { Organization } from
  '../../features/institution/organization-profile/organization.model';

export interface OrganizationBranding {
  organizationId: number;
  name: string;
  code: string;
  logoUrl: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class OrganizationBrandingService {

  private readonly authService = inject(AuthService);

  private readonly organizationService =
    inject(OrganizationService);

  private readonly brandingSubject =
    new BehaviorSubject<OrganizationBranding | null>(null);

  readonly branding$ = this.brandingSubject.asObservable();

  private loadedOrganizationId: number | null = null;

  private loadingOrganizationId: number | null = null;

  private logoObjectUrl: string | null = null;

  loadForCurrentUser(): void {

    const organizationId =
      this.authService.getUser()?.organizationId;

    if (!organizationId) {
      this.clear();
      return;
    }

    if (
      this.loadedOrganizationId === organizationId ||
      this.loadingOrganizationId === organizationId
    ) {
      return;
    }

    this.loadingOrganizationId = organizationId;

    // Remove previous tenant branding before loading another tenant.
    this.releaseLogoUrl();
    this.brandingSubject.next(null);

    forkJoin({
      organization:
        this.organizationService.getById(organizationId),

      logo:
        this.organizationService.getLogo(organizationId).pipe(
          catchError(() => of(null))
        )
    })
    .pipe(
      finalize(() => {
        if (this.loadingOrganizationId === organizationId) {
          this.loadingOrganizationId = null;
        }
      })
    )
    .subscribe({
      next: ({ organization, logo }) => {

        // Guard against a tenant change during the request.
        const currentOrganizationId =
          this.authService.getUser()?.organizationId;

        if (currentOrganizationId !== organizationId) {
          return;
        }

        if (logo && logo.size > 0) {
          this.logoObjectUrl =
            URL.createObjectURL(logo);
        }

        this.loadedOrganizationId = organizationId;

        this.brandingSubject.next({
          organizationId: organization.id,
          name: organization.name || 'School',
          code: organization.code || '',
          logoUrl: this.logoObjectUrl
        });
      },

      error: error => {
        console.error(
          'Unable to load organization branding:',
          error
        );

        this.loadedOrganizationId = null;
        this.brandingSubject.next(null);
      }
    });
  }

  refresh(): void {
    this.loadedOrganizationId = null;
    this.loadingOrganizationId = null;
    this.loadForCurrentUser();
  }

  clear(): void {
    this.releaseLogoUrl();

    this.loadedOrganizationId = null;
    this.loadingOrganizationId = null;

    this.brandingSubject.next(null);
  }

  private releaseLogoUrl(): void {
    if (this.logoObjectUrl) {
      URL.revokeObjectURL(this.logoObjectUrl);
      this.logoObjectUrl = null;
    }
  }
}
