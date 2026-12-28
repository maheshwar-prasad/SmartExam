import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  MatIconModule
} from '@angular/material/icon';

import {
  SubjectService
} from '../../services/subject.service';

import {
  SubjectRequest,
  SubjectUpdateRequest
} from '../../models/subject.model';

import { AcademicSessionService }
  from '../../../../institution/academic-session/academic-session.service';

import { AcademicSession }
  from '../../../../institution/academic-session/academic-session.model';

import { AuthService } from '../../../../../core/auth/auth';

@Component({
  selector: 'app-subject-form',
  standalone: true,

  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],

  templateUrl: './subject-form.html',
  styleUrl: './subject-form.scss'
})
export class SubjectFormComponent implements OnInit {

  // =========================================================
  // DEPENDENCIES
  // =========================================================

  private readonly fb =
    inject(FormBuilder);

  private readonly subjectService =
    inject(SubjectService);

  private readonly academicSessionService =
    inject(AcademicSessionService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);

  private readonly authService =
    inject(AuthService);


  // =========================================================
  // CONSTANTS
  // =========================================================

  organizationId: number | null = null;


  // =========================================================
  // FORM
  // =========================================================

  subjectForm!: FormGroup;


  // =========================================================
  // DATA
  // =========================================================

  academicSessions: AcademicSession[] = [];


  // =========================================================
  // STATE
  // =========================================================

  isEditMode = false;

  subjectId: number | null = null;

  loading = false;

  loadingSessions = false;

  submitting = false;

  errorMessage = '';

  successMessage = '';


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    const organizationId = Number(
      this.authService.getUser()?.organizationId
    );

    if (!Number.isInteger(organizationId) || organizationId <= 0) {
      this.errorMessage = 'Organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = organizationId;
    this.initializeForm();
    this.subjectForm.patchValue({ organizationId });

    this.loadAcademicSessions();

    const id =
      this.route.snapshot.paramMap.get('id');

    if (id) {

      this.subjectId = Number(id);

      this.isEditMode = true;

      this.loadSubject(this.subjectId);
    }
  }


  // =========================================================
  // INITIALIZE FORM
  // =========================================================

  private initializeForm(): void {

    this.subjectForm =
      this.fb.group({

        organizationId: [
          this.organizationId ?? 0,
          [Validators.required, Validators.min(1)]
        ],

        academicSessionId: [
          null
        ],

        name: [
          '',
          [
            Validators.required,
            Validators.maxLength(150)
          ]
        ],

        code: [
          '',
          [
            Validators.required,
            Validators.maxLength(50)
          ]
        ],

        description: [
          '',
          Validators.maxLength(500)
        ],

        theoryMarks: [
          null,
          [
            Validators.min(0)
          ]
        ],

        practicalMarks: [
          null,
          [
            Validators.min(0)
          ]
        ],

        passMarks: [
          null,
          [
            Validators.min(0)
          ]
        ],

        displayOrder: [
          0,
          [
            Validators.min(0)
          ]
        ],

        active: [
          true
        ]

      });
  }


  // =========================================================
  // LOAD ACADEMIC SESSIONS
  // =========================================================

  private loadAcademicSessions(): void {

    this.loadingSessions = true;

    this.academicSessionService
      .getAcademicSessions()
      .subscribe({

        next: (response: AcademicSession[]) => {

          console.log(
            'Academic sessions API response:',
            response
          );

          const organizationId = this.organizationId;

          this.academicSessions =
            (response ?? [])
              .filter(session =>
                session.active === true &&
                organizationId !== null &&
                Number((session as any).organizationId) === organizationId
              )
              .sort((a, b) =>
                (a.name ?? '').localeCompare(b.name ?? '')
              );

          console.log(
            'Academic sessions loaded:',
            this.academicSessions
          );

          this.loadingSessions = false;

          this.cdr.detectChanges();
        },

        error: (error: any) => {

          console.error(
            'Failed to load academic sessions:',
            error
          );

          this.academicSessions = [];

          this.loadingSessions = false;

          this.errorMessage =
            error?.error?.message ||
            'Failed to load academic sessions.';

          this.cdr.detectChanges();
        }

      });
  }


  // =========================================================
  // LOAD SUBJECT
  // =========================================================

  private loadSubject(id: number): void {

    this.loading = true;

    this.errorMessage = '';

    this.subjectService
      .getSubjectById(id)
      .subscribe({

        next: (subject) => {

          if (
            this.organizationId === null ||
            Number(subject.organizationId) !== this.organizationId
          ) {
            this.subjectForm.reset();
            this.errorMessage = 'You are not allowed to access this subject.';
            this.loading = false;
            this.cdr.detectChanges();
            return;
          }

          this.subjectForm.patchValue({

            organizationId:
              subject.organizationId,

            academicSessionId:
              subject.academicSessionId ?? null,

            name:
              subject.name,

            code:
              subject.code,

            description:
              subject.description ?? '',

            theoryMarks:
              subject.theoryMarks ?? null,

            practicalMarks:
              subject.practicalMarks ?? null,

            passMarks:
              subject.passMarks ?? null,

            displayOrder:
              subject.displayOrder ?? 0,

            active:
              subject.active

          });

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error: any) => {

          console.error(
            'Failed to load subject:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Failed to load subject.';

          this.loading = false;

          this.cdr.detectChanges();
        }

      });
  }


  // =========================================================
  // SUBMIT
  // =========================================================

  submit(): void {

    this.errorMessage = '';

    this.successMessage = '';


    if (this.subjectForm.invalid) {

      this.subjectForm.markAllAsTouched();

      return;
    }


    this.submitting = true;


    const formValue =
      this.subjectForm.getRawValue();


    if (
      this.isEditMode &&
      this.subjectId !== null
    ) {

      this.updateSubject(formValue);

    } else {

      this.createSubject(formValue);
    }
  }


  // =========================================================
  // CREATE
  // =========================================================

  private createSubject(
    formValue: any
  ): void {

    const request:
      SubjectRequest = {

        organizationId:
          this.requireOrganizationId(),

        academicSessionId:
          formValue.academicSessionId
            ? Number(formValue.academicSessionId)
            : undefined,

        name:
          formValue.name?.trim(),

        code:
          formValue.code?.trim(),

        description:
          formValue.description?.trim() || undefined,

        theoryMarks:
          this.toNumberOrUndefined(
            formValue.theoryMarks
          ),

        practicalMarks:
          this.toNumberOrUndefined(
            formValue.practicalMarks
          ),

        passMarks:
          this.toNumberOrUndefined(
            formValue.passMarks
          ),

        displayOrder:
          this.toNumberOrUndefined(
            formValue.displayOrder
          )

      };


    this.subjectService
      .createSubject(request)
      .subscribe({

        next: () => {

          this.submitting = false;

          this.successMessage =
            'Subject created successfully.';

          this.cdr.detectChanges();

          setTimeout(() => {

            this.router.navigate([
              '/academics/subjects'
            ]);

          }, 500);
        },

        error: (error: any) => {

          console.error(
            'Failed to create subject:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Failed to create subject.';

          this.submitting = false;

          this.cdr.detectChanges();
        }

      });
  }


  // =========================================================
  // UPDATE
  // =========================================================

  private updateSubject(
    formValue: any
  ): void {

    const request:
      SubjectUpdateRequest = {

        organizationId:
          this.requireOrganizationId(),

        academicSessionId:
          formValue.academicSessionId
            ? Number(formValue.academicSessionId)
            : undefined,

        name:
          formValue.name?.trim(),

        code:
          formValue.code?.trim(),

        description:
          formValue.description?.trim() || undefined,

        theoryMarks:
          this.toNumberOrUndefined(
            formValue.theoryMarks
          ),

        practicalMarks:
          this.toNumberOrUndefined(
            formValue.practicalMarks
          ),

        passMarks:
          this.toNumberOrUndefined(
            formValue.passMarks
          ),

        displayOrder:
          this.toNumberOrUndefined(
            formValue.displayOrder
          ),

        active:
          Boolean(formValue.active)

      };


    this.subjectService
      .updateSubject(
        this.subjectId!,
        request
      )
      .subscribe({

        next: () => {

          this.submitting = false;

          this.successMessage =
            'Subject updated successfully.';

          this.cdr.detectChanges();

          setTimeout(() => {

            this.router.navigate([
              '/academics/subjects'
            ]);

          }, 500);
        },

        error: (error: any) => {

          console.error(
            'Failed to update subject:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Failed to update subject.';

          this.submitting = false;

          this.cdr.detectChanges();
        }

      });
  }


  private requireOrganizationId(): number {
    if (this.organizationId === null || this.organizationId <= 0) {
      throw new Error('Organization information is missing. Please log in again.');
    }
    return this.organizationId;
  }


  // =========================================================
  // NUMBER HELPER
  // =========================================================

  private toNumberOrUndefined(
    value: any
  ): number | undefined {

    if (
      value === null ||
      value === undefined ||
      value === ''
    ) {

      return undefined;
    }

    const numberValue =
      Number(value);

    return Number.isNaN(numberValue)
      ? undefined
      : numberValue;
  }


  // =========================================================
  // CANCEL
  // =========================================================

  cancel(): void {

    this.router.navigate([
      '/academics/subjects'
    ]);
  }


  // =========================================================
  // VALIDATION GETTERS
  // =========================================================

  get name() {
    return this.subjectForm.get('name');
  }


  get code() {
    return this.subjectForm.get('code');
  }


  get description() {
    return this.subjectForm.get('description');
  }


  get theoryMarks() {
    return this.subjectForm.get('theoryMarks');
  }


  get practicalMarks() {
    return this.subjectForm.get('practicalMarks');
  }


  get passMarks() {
    return this.subjectForm.get('passMarks');
  }


  get displayOrder() {
    return this.subjectForm.get('displayOrder');
  }

}
