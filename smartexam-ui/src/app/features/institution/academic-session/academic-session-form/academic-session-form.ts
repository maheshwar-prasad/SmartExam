import { CommonModule } from '@angular/common';

import {
  Component,
  OnInit,
  inject
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  AcademicSessionService
} from '../academic-session.service';

import {
  AcademicSession,
  AcademicSessionCreateRequest,
  AcademicSessionUpdateRequest
} from '../academic-session.model';

import {
  Organization,
  PageResponse
} from '../../organization-profile/organization.model';

import {
  OrganizationService
} from '../../organization-profile/organization.service';

import {
  HttpErrorResponse
} from '@angular/common/http';

@Component({
  selector: 'app-academic-session-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './academic-session-form.html',
  styleUrls: ['./academic-session-form.scss']
})
export class AcademicSessionFormComponent
  implements OnInit {

  private readonly academicSessionService =
    inject(AcademicSessionService);

  private readonly organizationService =
    inject(OrganizationService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  academicSessionId: number | null = null;

  isEditMode = false;

  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';

  organizations: Organization[] = [];

  selectedOrganization: Organization | null = null;

  form = {
    name: '',
    code: '',
    startDate: '',
    endDate: '',
    description: '',
    active: true,
    currentSession: false,
    organizationId: null as number | null
  };

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    this.academicSessionId = idParam
      ? Number(idParam)
      : null;

    this.isEditMode =
      this.academicSessionId !== null &&
      !Number.isNaN(this.academicSessionId);

    console.log('Academic session ID:', this.academicSessionId);
    console.log('Edit mode:', this.isEditMode);

    this.loadOrganizations();
  }

  /**
   * Load organizations available for the logged-in user.
   */
  loadOrganizations(): void {
    this.loading = true;
    this.errorMessage = '';

    this.organizationService
      .getOrganizations(0, 20)
      .subscribe({
        next: (
          response: PageResponse<Organization>
        ) => {

          this.organizations =
            response?.content ?? [];

          if (this.organizations.length === 0) {
            this.errorMessage =
              'No organization found. Please create an organization first.';

            this.loading = false;
            return;
          }

          /*
           * Normal organization user:
           * only one organization should be available.
           */
          this.selectedOrganization =
            this.organizations[0];

          this.form.organizationId =
            this.selectedOrganization.id;

          if (
            this.isEditMode &&
            this.academicSessionId !== null
          ) {
            this.loadAcademicSession(
              this.academicSessionId
            );
          } else {
            this.loading = false;
          }
        },

        error: (error: HttpErrorResponse) => {
          console.error(
            'Unable to load organizations:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            'Unable to load organization information.';

          this.loading = false;
        }
      });
  }

  /**
   * Load academic session data in edit mode.
   */
  loadAcademicSession(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.academicSessionService
      .getAcademicSessionById(id)
      .subscribe({
        next: (session: AcademicSession) => {

          this.form = {
            name: session.name ?? '',
            code: session.code ?? '',
            startDate: this.toInputDate(
              session.startDate
            ),
            endDate: this.toInputDate(
              session.endDate
            ),
            description: session.description ?? '',
            active: session.active ?? true,
            currentSession:
              session.currentSession ?? false,
            organizationId:
              session.organizationId ??
              this.selectedOrganization?.id ??
              null
          };

          if (this.form.organizationId !== null) {
            this.selectedOrganization =
              this.organizations.find(
                organization =>
                  organization.id ===
                  this.form.organizationId
              ) ?? null;
          }

          this.loading = false;
        },

        error: (error: HttpErrorResponse) => {
          console.error(
            'Unable to load academic session:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            'Unable to load academic session.';

          this.loading = false;
        }
      });
  }

  /**
   * Convert backend date value to input date format.
   *
   * HTML input type="date" requires:
   * yyyy-MM-dd
   */
  private toInputDate(
    date: string | null | undefined
  ): string {
    if (!date) {
      return '';
    }

    return date.substring(0, 10);
  }

  /**
   * Handle organization dropdown change.
   */
  onOrganizationChange(
    organizationId: number | string | null
  ): void {

    if (
      organizationId === null ||
      organizationId === undefined ||
      organizationId === ''
    ) {
      this.form.organizationId = null;
      this.selectedOrganization = null;
      return;
    }

    const selectedId = Number(organizationId);

    if (Number.isNaN(selectedId)) {
      this.form.organizationId = null;
      this.selectedOrganization = null;
      return;
    }

    this.form.organizationId = selectedId;

    this.selectedOrganization =
      this.organizations.find(
        organization =>
          organization.id === selectedId
      ) ?? null;
  }

  /**
   * Create or update academic session.
   */
  saveAcademicSession(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.saving) {
      return;
    }

    if (!this.form.name.trim()) {
      this.errorMessage =
        'Academic session name is required.';
      return;
    }

    if (!this.form.code.trim()) {
      this.errorMessage =
        'Academic session code is required.';
      return;
    }

    if (!this.form.startDate) {
      this.errorMessage =
        'Start date is required.';
      return;
    }

    if (!this.form.endDate) {
      this.errorMessage =
        'End date is required.';
      return;
    }

    if (
      new Date(this.form.startDate).getTime() >
      new Date(this.form.endDate).getTime()
    ) {
      this.errorMessage =
        'End date must be after start date.';
      return;
    }

    /*
     * Important:
     * organizationId is number | null in the form.
     * After this validation TypeScript can safely use it as number.
     */
    const organizationId =
      this.form.organizationId;

    if (
      organizationId === null ||
      organizationId === undefined
    ) {
      this.errorMessage =
        'Organization is not available. Please select an organization first.';
      return;
    }

    const request:
      AcademicSessionCreateRequest |
      AcademicSessionUpdateRequest = {
      name: this.form.name.trim(),
      code: this.form.code.trim(),
      startDate: this.form.startDate,
      endDate: this.form.endDate,
      description: this.form.description.trim(),
      active: this.form.active,
      currentSession: this.form.currentSession,
      organizationId: organizationId
    };

    console.log(
      'Academic session request payload:',
      request
    );

    this.saving = true;

    if (
      this.isEditMode &&
      this.academicSessionId !== null
    ) {
      this.updateAcademicSession(
        this.academicSessionId,
        request as AcademicSessionUpdateRequest
      );
    } else {
      this.createAcademicSession(
        request as AcademicSessionCreateRequest
      );
    }
  }

  /**
   * Create academic session.
   */
  private createAcademicSession(
    request: AcademicSessionCreateRequest
  ): void {

    this.academicSessionService
      .createAcademicSession(request)
      .subscribe({
        next: (response: AcademicSession) => {
          console.log(
            'Academic session created:',
            response
          );

          this.saving = false;

          this.router.navigate([
            '/institution/academic-sessions'
          ]);
        },

        error: (error: HttpErrorResponse) => {
          console.error(
            'Unable to create academic session:',
            error
          );

          this.saving = false;

          this.errorMessage =
            error?.error?.message ||
            error?.error?.error ||
            error?.message ||
            'Unable to create academic session.';
        }
      });
  }

  /**
   * Update academic session.
   */
  private updateAcademicSession(
    id: number,
    request: AcademicSessionUpdateRequest
  ): void {

    this.academicSessionService
      .updateAcademicSession(id, request)
      .subscribe({
        next: (response: AcademicSession) => {
          console.log(
            'Academic session updated:',
            response
          );

          this.saving = false;

          this.router.navigate([
            '/institution/academic-sessions'
          ]);
        },

        error: (error: HttpErrorResponse) => {
          console.error(
            'Unable to update academic session:',
            error
          );

          this.saving = false;

          this.errorMessage =
            error?.error?.message ||
            error?.error?.error ||
            error?.message ||
            'Unable to update academic session.';
        }
      });
  }

  /**
   * Cancel create/edit operation.
   */
  cancel(): void {
    this.router.navigate([
      '/institution/academic-sessions'
    ]);
  }
}
