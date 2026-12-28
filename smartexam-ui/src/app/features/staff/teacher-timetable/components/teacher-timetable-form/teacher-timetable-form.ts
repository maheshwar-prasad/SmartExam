/*
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { finalize } from 'rxjs/operators';

import {
  TeacherTimetable,
  TeacherTimetableRequest,
  TeacherTimetableUpdateRequest,
  DayOfWeek
} from '../../models/teacher-timetable.model';

import {
  TeacherTimetableService
} from '../../services/teacher-timetable.service';

import {
  TeacherSubjectAssignment
} from '../../../teacher-subject-assignment/models/teacher-subject-assignment.model';

import {
  TeacherSubjectAssignmentService
} from '../../../teacher-subject-assignment/services/teacher-subject-assignment.service';


@Component({
  selector: 'app-teacher-timetable-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  templateUrl: './teacher-timetable-form.html',
  styleUrl: './teacher-timetable-form.scss'
})
export class TeacherTimetableFormComponent implements OnInit {

  // =========================================================
  // SERVICES
  // =========================================================

  private readonly fb = inject(FormBuilder);

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

   */
/** True when this shared form is opened from the Academics module. *//*

  get isClassTimetableMode(): boolean {
    return this.router.url.includes('/academics/class-timetable');
  }

  private readonly timetableService =
    inject(TeacherTimetableService);

  private readonly assignmentService =
    inject(TeacherSubjectAssignmentService);
  private readonly cdr = inject(ChangeDetectorRef);

  // =========================================================
  // ORGANIZATION
  // =========================================================

  readonly organizationId = 1;


  // =========================================================
  // FORM
  // =========================================================

  timetableForm: FormGroup = this.createForm();


  // =========================================================
  // STATE
  // =========================================================

  loading = false;

  submitting = false;

  errorMessage = '';

  successMessage = '';

  isEditMode = false;

  timetableId: number | null = null;


  // =========================================================
  // ASSIGNMENTS
  // =========================================================

  assignments: TeacherSubjectAssignment[] = [];

  activeAssignments: TeacherSubjectAssignment[] = [];


  // =========================================================
  // DAYS
  // =========================================================

  readonly days: {
    value: DayOfWeek;
    label: string;
  }[] = [

    {
      value: 'MONDAY',
      label: 'Monday'
    },

    {
      value: 'TUESDAY',
      label: 'Tuesday'
    },

    {
      value: 'WEDNESDAY',
      label: 'Wednesday'
    },

    {
      value: 'THURSDAY',
      label: 'Thursday'
    },

    {
      value: 'FRIDAY',
      label: 'Friday'
    },

    {
      value: 'SATURDAY',
      label: 'Saturday'
    },

    {
      value: 'SUNDAY',
      label: 'Sunday'
    }

  ];


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    this.resolveMode();

    this.loadFormData();


  }


  // =========================================================
  // FORM
  // =========================================================

  private createForm(): FormGroup {

    return this.fb.group({

      teacherSubjectAssignmentId: [
        null,
        Validators.required
      ],

      dayOfWeek: [
        null,
        Validators.required
      ],

      startTime: [
        '',
        Validators.required
      ],

      endTime: [
        '',
        Validators.required
      ],

      roomNumber: [
        '',
        [
          Validators.maxLength(50)
        ]
      ],

      active: [
        true
      ]

    });

  }


  // =========================================================
  // MODE
  // =========================================================

    private resolveMode(): void {

      const id =
        this.route.snapshot.paramMap.get('id');


       */
/*
       * /create
       *
       * There is no ID, therefore this is CREATE mode.
       *//*


      if (!id) {

        this.isEditMode = false;

        this.timetableId = null;

        return;

      }


       */
/*
       * /edit/:id
       *//*


      const parsedId =
        Number(id);


      if (
        Number.isNaN(parsedId) ||
        parsedId <= 0
      ) {

        this.isEditMode = false;
        this.timetableId = null;

        this.errorMessage =
          'Invalid timetable ID.';

        return;

      }


      this.timetableId = parsedId;

      this.isEditMode = true;

    }

  // =========================================================
  // LOAD FORM DATA
  // =========================================================

    private loadFormData(): void {

      this.loading = true;
      this.errorMessage = '';

      if (this.isEditMode) {

        // EDIT
        this.loadDataForEdit();

      } else {

        // CREATE
        this.loadAssignmentsForCreate();

      }

    }

  // =========================================================
  // CREATE MODE - LOAD ASSIGNMENTS
  // =========================================================

    private loadAssignmentsForCreate(): void {

      this.loading = true;
      this.errorMessage = '';

      this.assignmentService
        .getAssignments()
        .pipe(
          finalize(() => {
            this.loading = false;
            this.cdr.detectChanges();
          })
        )
        .subscribe({

          next: assignments => {

            console.log(
              '[TeacherTimetable] Create - Assignments:',
              assignments
            );


             */
/*
             * Do NOT filter by organizationId here.
             *
             * The API response does not contain organizationId.
             *//*


            this.assignments =
              assignments ?? [];


             */
/*
             * Create mode should only show active assignments.
             *//*


            this.activeAssignments =
              this.assignments.filter(
                assignment =>
                  assignment.active === true
              );


            console.log(
              '[TeacherTimetable] Create - Active assignments:',
              this.activeAssignments
            );


             */
/*
             * Make sure the create form starts clean.
             *//*


            this.timetableForm.reset({

              teacherSubjectAssignmentId: null,

              dayOfWeek: null,

              startTime: '',

              endTime: '',

              roomNumber: '',

              active: true

            });

          },

          error: error => {

            console.error(
              '[TeacherTimetable] Create - Error loading assignments:',
              error
            );


            this.assignments = [];

            this.activeAssignments = [];


            this.errorMessage =
              error?.error?.message ??
              error?.message ??
              'Unable to load teacher subject assignments.';

          }

        });

    }


  // =========================================================
  // EDIT MODE - LOAD TIMETABLE + ASSIGNMENTS
  // =========================================================

  private loadDataForEdit(): void {

    if (!this.timetableId) {

      this.loading = false;

      this.errorMessage = 'Invalid timetable ID.';

      return;
    }


    this.loading = true;
    this.errorMessage = '';


    // First load the timetable itself.
    this.timetableService
      .getTimetableById(this.timetableId)
      .subscribe({

        next: timetable => {

          console.log(
            '[TeacherTimetable] Existing timetable:',
            timetable
          );


          // Now load assignments.
          this.loadAssignmentsForEdit(
            timetable
          );

        },

        error: error => {

          console.error(
            '[TeacherTimetable] Error loading timetable:',
            error
          );


          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            error?.message ??
            'Unable to load timetable.';

        }

      });

  }
  private loadAssignmentsForEdit(
    timetable: TeacherTimetable
  ): void {

    this.assignmentService
      .getAssignments()
      .subscribe({

        next: assignments => {

          console.log(
            '[TeacherTimetable] Assignments:',
            assignments
          );


          this.assignments =
            assignments ?? [];


          this.activeAssignments =
            this.assignments.filter(
              assignment =>
                assignment.active === true
            );


          const assignmentId =
            Number(
              timetable.teacherSubjectAssignmentId
            );


          console.log(
            '[TeacherTimetable] Required assignment ID:',
            assignmentId
          );


           */
/*
           * Find the assignment referenced by the
           * existing timetable.
           *//*


          let assignment =
            this.assignments.find(
              item =>
                Number(item.id) === assignmentId
            );


           */
/*
           * If it is not present in the list,
           * load it directly.
           *//*


          if (!assignment) {

            this.loadAssignmentByIdForEdit(
              assignmentId,
              timetable
            );

            return;
          }


           */
/*
           * Make sure the existing assignment is available
           * in the dropdown even when inactive.
           *//*


          this.addAssignmentToDropdown(
            assignment
          );


           */
/*
           * IMPORTANT:
           * Patch the form only AFTER the assignment has
           * been added to the dropdown.
           *//*


          this.patchForm(
            timetable
          );


          this.loading = false;
          this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            '[TeacherTimetable] Error loading assignments:',
            error
          );


          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            error?.message ??
            'Unable to load teacher subject assignments.';

        }

      });

  }
  private loadAssignmentByIdForEdit(
    assignmentId: number,
    timetable: TeacherTimetable
  ): void {

    this.assignmentService
      .getAssignmentById(assignmentId)
      .subscribe({

        next: assignment => {

          console.log(
            '[TeacherTimetable] Assignment by ID:',
            assignment
          );


          if (!assignment) {

            this.loading = false;

            this.errorMessage =
              'Teacher Subject Assignment could not be found.';

            return;
          }


           */
/*
           * Add it to both collections.
           *//*


          this.assignments = [
            ...this.assignments,
            assignment
          ];


          this.addAssignmentToDropdown(
            assignment
          );


           */
/*
           * Patch after assignment is available.
           *//*


          this.patchForm(
            timetable
          );


          this.loading = false;

        },

        error: error => {

          console.error(
            '[TeacherTimetable] Error loading assignment:',
            error
          );


          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            error?.message ??
            'Unable to load Teacher Subject Assignment.';

        }

      });

  }

  // =========================================================
  // ORGANIZATION FILTER
  // =========================================================

  private filterOrganizationAssignments(
    assignments: TeacherSubjectAssignment[]
  ): TeacherSubjectAssignment[] {

    return assignments.filter(
      assignment => {

         */
/*
         * The application currently uses organization 1.
         *//*


        return Number(
          assignment.organizationId
        ) === this.organizationId;

      }
    );

  }


  // =========================================================
  // LOAD EXISTING ASSIGNMENT
  // =========================================================

  private loadExistingAssignmentAndPatch(
    timetable: TeacherTimetable
  ): void {

    const assignmentId =
      Number(
        timetable.teacherSubjectAssignmentId
      );


     */
/*
     * Try to find the assignment in the assignments
     * already loaded.
     *//*


    const existingAssignment =
      this.assignments.find(
        assignment =>
          Number(assignment.id) ===
          assignmentId
      );


    if (existingAssignment) {

       */
/*
       * Existing assignment may be inactive.
       *
       * It must still be available while editing an
       * existing timetable.
       *//*


      this.addAssignmentToDropdown(
        existingAssignment
      );


      this.patchForm(
        timetable
      );


      this.loading = false;

      return;
    }


     */
/*
     * Assignment was not returned by getAssignments().
     *
     * Load the exact assignment referenced by the timetable.
     *//*


    this.assignmentService
      .getAssignmentById(assignmentId)
      .pipe(
        catchError(error => {

          console.error(
            '[TeacherTimetable] Unable to load current assignment:',
            error
          );

          return of(null);

        })
      )
      .subscribe({

        next: assignment => {

          if (assignment) {

            console.log(
              '[TeacherTimetable] Current assignment loaded:',
              assignment
            );


            this.addAssignmentToCollections(
              assignment
            );

          }


           */
/*
           * Patch the timetable after the assignment has
           * been loaded/added.
           *//*


          this.patchForm(
            timetable
          );


          this.loading = false;

        },

        error: error => {

          console.error(
            '[TeacherTimetable] Assignment loading error:',
            error
          );


           */
/*
           * Even if assignment lookup fails, patch the
           * timetable so the remaining edit fields load.
           *//*


          this.patchForm(
            timetable
          );


          this.loading = false;

          this.errorMessage =
            'Unable to load the Teacher Subject Assignment.';

        }

      });

  }


  // =========================================================
  // ADD ASSIGNMENT
  // =========================================================

  private addAssignmentToCollections(
    assignment: TeacherSubjectAssignment
  ): void {

    const assignmentExists =
      this.assignments.some(
        item =>
          Number(item.id) ===
          Number(assignment.id)
      );


    if (!assignmentExists) {

      this.assignments = [
        ...this.assignments,
        assignment
      ];

    }


    this.addAssignmentToDropdown(
      assignment
    );

  }


  // =========================================================
  // ADD TO DROPDOWN
  // =========================================================

  private addAssignmentToDropdown(
    assignment: TeacherSubjectAssignment
  ): void {

    const exists =
      this.activeAssignments.some(
        item =>
          Number(item.id) ===
          Number(assignment.id)
      );


    if (!exists) {

      this.activeAssignments = [
        ...this.activeAssignments,
        assignment
      ];

    }

  }


  // =========================================================
  // PATCH FORM
  // =========================================================

  private patchForm(
    timetable: TeacherTimetable
  ): void {

    this.timetableForm.patchValue({

      teacherSubjectAssignmentId:
        Number(
          timetable.teacherSubjectAssignmentId
        ),

      dayOfWeek:
        timetable.dayOfWeek,

      startTime:
        this.normalizeTime(
          timetable.startTime
        ),

      endTime:
        this.normalizeTime(
          timetable.endTime
        ),

      roomNumber:
        timetable.roomNumber ?? '',

      active:
        timetable.active

    });


    console.log(
      '[TeacherTimetable] Form value:',
      this.timetableForm.getRawValue()
    );
    this.cdr.detectChanges();
  }


  // =========================================================
  // TIME NORMALIZATION
  // =========================================================

  private normalizeTime(
    time: string | null | undefined
  ): string {

    if (!time) {
      return '';
    }


    return time.substring(
      0,
      5
    );

  }


  // =========================================================
  // ASSIGNMENT CHANGE
  // =========================================================

  onAssignmentChange(): void {

    const assignment =
      this.getSelectedAssignment();


    if (!assignment) {

      this.errorMessage = '';

      return;
    }


     */
/*
     * An inactive assignment is allowed to remain selected
     * when editing an existing timetable.
     *
     * If the user selects an inactive assignment manually
     * while creating, show a warning.
     *//*


    if (
      !assignment.active &&
      !this.isEditMode
    ) {

      this.errorMessage =
        'The selected Teacher Subject Assignment is inactive.';

      return;
    }


    this.errorMessage = '';

  }


  // =========================================================
  // SELECTED ASSIGNMENT
  // =========================================================

  getSelectedAssignment():
    TeacherSubjectAssignment | null {

    const assignmentId =
      Number(
        this.timetableForm.get(
          'teacherSubjectAssignmentId'
        )?.value
      );


    if (
      !assignmentId ||
      Number.isNaN(assignmentId)
    ) {

      return null;

    }


    return (
      this.assignments.find(
        assignment =>
          Number(assignment.id) ===
          assignmentId
      ) ?? null
    );

  }


  // =========================================================
  // DISPLAY HELPERS
  // =========================================================

  getTeacherName(
    assignment: TeacherSubjectAssignment
  ): string {

    return (
      assignment.teacherName ??
      'N/A'
    );

  }


  getSubjectName(
    assignment: TeacherSubjectAssignment
  ): string {

    return (
      assignment.subjectName ??
      'N/A'
    );

  }


  getClassName(
    assignment: TeacherSubjectAssignment
  ): string {

    return (
      assignment.classRoomName ??
      'N/A'
    );

  }


  getSectionName(
    assignment: TeacherSubjectAssignment
  ): string {

    return (
      assignment.sectionName ??
      'N/A'
    );

  }


  getAcademicSessionName(
    assignment: TeacherSubjectAssignment
  ): string {

    return (
      assignment.academicSessionName ??
      'N/A'
    );

  }


  // =========================================================
  // VALIDATION
  // =========================================================

  isFieldInvalid(
    fieldName: string
  ): boolean {

    const field =
      this.timetableForm.get(
        fieldName
      );


    return !!(
      field &&
      field.invalid &&
      (
        field.dirty ||
        field.touched
      )
    );

  }


  getFieldError(
    fieldName: string
  ): string {

    const field =
      this.timetableForm.get(
        fieldName
      );


    if (
      !field ||
      !field.errors
    ) {

      return '';

    }


    if (
      field.errors['required']
    ) {

      switch (fieldName) {

        case 'teacherSubjectAssignmentId':
          return 'Teacher Subject Assignment is required.';

        case 'dayOfWeek':
          return 'Day is required.';

        case 'startTime':
          return 'Start time is required.';

        case 'endTime':
          return 'End time is required.';

        default:
          return 'This field is required.';

      }

    }


    if (
      field.errors['maxlength']
    ) {

      return 'Room number cannot exceed 50 characters.';

    }


    return '';

  }


  // =========================================================
  // TIME VALIDATION
  // =========================================================

  isTimeRangeInvalid(): boolean {

    const startTime =
      this.timetableForm.get(
        'startTime'
      )?.value;


    const endTime =
      this.timetableForm.get(
        'endTime'
      )?.value;


    if (
      !startTime ||
      !endTime
    ) {

      return false;

    }


    return startTime >= endTime;

  }


  // =========================================================
  // SUBMIT
  // =========================================================

  onSubmit(): void {

    this.errorMessage = '';

    this.successMessage = '';


    this.timetableForm.markAllAsTouched();


    if (
      this.timetableForm.invalid
    ) {

      return;

    }


    if (
      this.isTimeRangeInvalid()
    ) {

      this.errorMessage =
        'End time must be later than start time.';

      return;

    }


    const assignment =
      this.getSelectedAssignment();


    if (!assignment) {

      this.errorMessage =
        'Please select a valid Teacher Subject Assignment.';

      return;

    }


     */
/*
     * IMPORTANT:
     *
     * When editing an existing timetable, an assignment
     * may have become inactive after the timetable was created.
     *
     * Therefore:
     *
     * CREATE  -> inactive assignment NOT allowed
     * EDIT    -> existing inactive assignment allowed
     *//*


    if (
      !this.isEditMode &&
      !assignment.active
    ) {

      this.errorMessage =
        'The selected Teacher Subject Assignment is inactive.';

      return;

    }


    const formValue =
      this.timetableForm.getRawValue();


    this.submitting = true;


    if (this.isEditMode) {

      this.updateTimetable(
        formValue
      );

    } else {

      this.createTimetable(
        formValue
      );

    }

  }


  // =========================================================
  // CREATE
  // =========================================================

  private createTimetable(
    formValue: any
  ): void {

    const request:
      TeacherTimetableRequest = {

      teacherSubjectAssignmentId:
        Number(
          formValue.teacherSubjectAssignmentId
        ),

      dayOfWeek:
        formValue.dayOfWeek as DayOfWeek,

      startTime:
        formValue.startTime,

      endTime:
        formValue.endTime,

      roomNumber:
        formValue.roomNumber?.trim() ||
        null

    };


    this.timetableService
      .createTimetable(
        request
      )
      .subscribe({

        next: () => {

          this.submitting = false;
          this.cdr.detectChanges();
          this.successMessage = this.isClassTimetableMode
            ? 'Class timetable created successfully.'
            : 'Teacher timetable created successfully.';


          setTimeout(() => {

            this.router.navigate([
              this.isClassTimetableMode
                ? '/academics/class-timetable'
                : '/staff/teacher-timetable'
            ]);

          }, 600);

        },


        error: error => {

          console.error(
            'Error creating timetable:',
            error
          );


          this.submitting = false;
          this.cdr.detectChanges();
          this.errorMessage =
            this.getApiErrorMessage(
              error,
              'Unable to create teacher timetable.'
            );

        }

      });

  }


  // =========================================================
  // UPDATE
  // =========================================================

  private updateTimetable(
    formValue: any
  ): void {

    if (!this.timetableId) {

      this.submitting = false;

      this.errorMessage =
        'Invalid timetable ID.';

      return;

    }


    const request:
      TeacherTimetableUpdateRequest = {

      teacherSubjectAssignmentId:
        Number(
          formValue.teacherSubjectAssignmentId
        ),

      dayOfWeek:
        formValue.dayOfWeek as DayOfWeek,

      startTime:
        formValue.startTime,

      endTime:
        formValue.endTime,

      roomNumber:
        formValue.roomNumber?.trim() ||
        null,

      active:
        formValue.active === true

    };


    console.log(
      '[TeacherTimetable] Update request:',
      request
    );


    this.timetableService
      .updateTimetable(
        this.timetableId,
        request
      )
      .subscribe({

        next: () => {

          this.submitting = false;

          this.successMessage = this.isClassTimetableMode
            ? 'Class timetable updated successfully.'
            : 'Teacher timetable updated successfully.';


          setTimeout(() => {

            this.router.navigate([
              this.isClassTimetableMode
                ? '/academics/class-timetable'
                : '/staff/teacher-timetable'
            ]);

          }, 600);

        },


        error: error => {

          console.error(
            'Error updating timetable:',
            error
          );


          this.submitting = false;

          this.errorMessage =
            this.getApiErrorMessage(
              error,
              'Unable to update teacher timetable.'
            );

        }

      });

  }


  // =========================================================
  // API ERROR
  // =========================================================

  private getApiErrorMessage(
    error: any,
    defaultMessage: string
  ): string {

    if (
      error?.error?.message
    ) {

      return error.error.message;

    }


    if (
      error?.error?.error
    ) {

      return error.error.error;

    }


    if (
      typeof error?.error === 'string'
    ) {

      return error.error;

    }


    if (
      error?.message
    ) {

      return error.message;

    }


    return defaultMessage;

  }


  // =========================================================
  // CANCEL
  // =========================================================

  cancel(): void {

    this.router.navigate([
      this.isClassTimetableMode
        ? '/academics/class-timetable'
        : '/staff/teacher-timetable'
    ]);

  }


  // =========================================================
  // FORM TITLE
  // =========================================================

  get pageTitle(): string {
    if (this.isClassTimetableMode) {
      return this.isEditMode
        ? 'Edit Class Timetable'
        : 'Create Class Timetable';
    }

    return this.isEditMode
      ? 'Edit Teacher Timetable'
      : 'Create Teacher Timetable';
  }


  get pageDescription(): string {
    if (this.isClassTimetableMode) {
      return this.isEditMode
        ? 'Update the class timetable schedule.'
        : 'Create a timetable entry for a class and section.';
    }

    return this.isEditMode
      ? 'Update the teacher timetable schedule.'
      : 'Create a timetable entry for a teacher subject assignment.';
  }


  get submitButtonText(): string {

    if (this.submitting) {

      return this.isEditMode
        ? 'Updating...'
        : 'Creating...';

    }


    return this.isEditMode
      ? 'Update Timetable'
      : 'Create Timetable';

  }

}
 */
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { finalize } from 'rxjs/operators';

import {
  TeacherTimetable,
  TeacherTimetableRequest,
  TeacherTimetableUpdateRequest,
  DayOfWeek
} from '../../models/teacher-timetable.model';

import {
  TeacherTimetableService
} from '../../services/teacher-timetable.service';

import {
  TeacherSubjectAssignment
} from '../../../teacher-subject-assignment/models/teacher-subject-assignment.model';

import {
  TeacherSubjectAssignmentService
} from '../../../teacher-subject-assignment/services/teacher-subject-assignment.service';


@Component({
  selector: 'app-teacher-timetable-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  templateUrl: './teacher-timetable-form.html',
  styleUrl: './teacher-timetable-form.scss'
})
export class TeacherTimetableFormComponent implements OnInit {

  // =========================================================
  // SERVICES
  // =========================================================

  private readonly fb = inject(FormBuilder);

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  /** Shared form modes: Teacher, Class, or Room Timetable. */
  get isRoomTimetableMode(): boolean {
    return this.router.url.includes('/academics/room-timetable');
  }

  get isClassTimetableMode(): boolean {
    return this.router.url.includes('/academics/class-timetable');
  }

  get timetableModeLabel(): string {
    if (this.isRoomTimetableMode) return 'Room Timetable';
    if (this.isClassTimetableMode) return 'Class Timetable';
    return 'Teacher Timetable';
  }

  get timetableBaseRoute(): string {
    if (this.isRoomTimetableMode) return '/academics/room-timetable';
    if (this.isClassTimetableMode) return '/academics/class-timetable';
    return '/staff/teacher-timetable';
  }

  private readonly timetableService =
    inject(TeacherTimetableService);

  private readonly assignmentService =
    inject(TeacherSubjectAssignmentService);
  private readonly cdr = inject(ChangeDetectorRef);

  // =========================================================
  // ORGANIZATION
  // =========================================================

  readonly organizationId = 1;


  // =========================================================
  // FORM
  // =========================================================

  timetableForm: FormGroup = this.createForm();


  // =========================================================
  // STATE
  // =========================================================

  loading = false;

  submitting = false;

  errorMessage = '';

  successMessage = '';

  isEditMode = false;

  timetableId: number | null = null;


  // =========================================================
  // ASSIGNMENTS
  // =========================================================

  assignments: TeacherSubjectAssignment[] = [];

  activeAssignments: TeacherSubjectAssignment[] = [];


  // =========================================================
  // DAYS
  // =========================================================

  readonly days: {
    value: DayOfWeek;
    label: string;
  }[] = [

    {
      value: 'MONDAY',
      label: 'Monday'
    },

    {
      value: 'TUESDAY',
      label: 'Tuesday'
    },

    {
      value: 'WEDNESDAY',
      label: 'Wednesday'
    },

    {
      value: 'THURSDAY',
      label: 'Thursday'
    },

    {
      value: 'FRIDAY',
      label: 'Friday'
    },

    {
      value: 'SATURDAY',
      label: 'Saturday'
    },

    {
      value: 'SUNDAY',
      label: 'Sunday'
    }

  ];


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    this.resolveMode();

    this.loadFormData();


  }


  // =========================================================
  // FORM
  // =========================================================

  private createForm(): FormGroup {

    return this.fb.group({

      teacherSubjectAssignmentId: [
        null,
        Validators.required
      ],

      dayOfWeek: [
        null,
        Validators.required
      ],

      startTime: [
        '',
        Validators.required
      ],

      endTime: [
        '',
        Validators.required
      ],

      roomNumber: [
        '',
        [
          Validators.maxLength(50)
        ]
      ],

      active: [
        true
      ]

    });

  }


  // =========================================================
  // MODE
  // =========================================================

    private resolveMode(): void {

      const id =
        this.route.snapshot.paramMap.get('id');


      /*
       * /create
       *
       * There is no ID, therefore this is CREATE mode.
       */

      if (!id) {

        this.isEditMode = false;

        this.timetableId = null;

        return;

      }


      /*
       * /edit/:id
       */

      const parsedId =
        Number(id);


      if (
        Number.isNaN(parsedId) ||
        parsedId <= 0
      ) {

        this.isEditMode = false;
        this.timetableId = null;

        this.errorMessage =
          'Invalid timetable ID.';

        return;

      }


      this.timetableId = parsedId;

      this.isEditMode = true;

    }

  // =========================================================
  // LOAD FORM DATA
  // =========================================================

    private loadFormData(): void {

      this.loading = true;
      this.errorMessage = '';

      if (this.isEditMode) {

        // EDIT
        this.loadDataForEdit();

      } else {

        // CREATE
        this.loadAssignmentsForCreate();

      }

    }

  // =========================================================
  // CREATE MODE - LOAD ASSIGNMENTS
  // =========================================================

    private loadAssignmentsForCreate(): void {

      this.loading = true;
      this.errorMessage = '';

      this.assignmentService
        .getAssignments()
        .pipe(
          finalize(() => {
            this.loading = false;
            this.cdr.detectChanges();
          })
        )
        .subscribe({

          next: assignments => {

            console.log(
              '[TeacherTimetable] Create - Assignments:',
              assignments
            );


            /*
             * Do NOT filter by organizationId here.
             *
             * The API response does not contain organizationId.
             */

            this.assignments =
              assignments ?? [];


            /*
             * Create mode should only show active assignments.
             */

            this.activeAssignments =
              this.assignments.filter(
                assignment =>
                  assignment.active === true
              );


            console.log(
              '[TeacherTimetable] Create - Active assignments:',
              this.activeAssignments
            );


            /*
             * Make sure the create form starts clean.
             */

            this.timetableForm.reset({

              teacherSubjectAssignmentId: null,

              dayOfWeek: null,

              startTime: '',

              endTime: '',

              roomNumber: '',

              active: true

            });

          },

          error: error => {

            console.error(
              '[TeacherTimetable] Create - Error loading assignments:',
              error
            );


            this.assignments = [];

            this.activeAssignments = [];


            this.errorMessage =
              error?.error?.message ??
              error?.message ??
              'Unable to load teacher subject assignments.';

          }

        });

    }


  // =========================================================
  // EDIT MODE - LOAD TIMETABLE + ASSIGNMENTS
  // =========================================================

  private loadDataForEdit(): void {

    if (!this.timetableId) {

      this.loading = false;

      this.errorMessage = 'Invalid timetable ID.';

      return;
    }


    this.loading = true;
    this.errorMessage = '';


    // First load the timetable itself.
    this.timetableService
      .getTimetableById(this.timetableId)
      .subscribe({

        next: timetable => {

          console.log(
            '[TeacherTimetable] Existing timetable:',
            timetable
          );


          // Now load assignments.
          this.loadAssignmentsForEdit(
            timetable
          );

        },

        error: error => {

          console.error(
            '[TeacherTimetable] Error loading timetable:',
            error
          );


          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            error?.message ??
            'Unable to load timetable.';

        }

      });

  }
  private loadAssignmentsForEdit(
    timetable: TeacherTimetable
  ): void {

    this.assignmentService
      .getAssignments()
      .subscribe({

        next: assignments => {

          console.log(
            '[TeacherTimetable] Assignments:',
            assignments
          );


          this.assignments =
            assignments ?? [];


          this.activeAssignments =
            this.assignments.filter(
              assignment =>
                assignment.active === true
            );


          const assignmentId =
            Number(
              timetable.teacherSubjectAssignmentId
            );


          console.log(
            '[TeacherTimetable] Required assignment ID:',
            assignmentId
          );


          /*
           * Find the assignment referenced by the
           * existing timetable.
           */

          let assignment =
            this.assignments.find(
              item =>
                Number(item.id) === assignmentId
            );


          /*
           * If it is not present in the list,
           * load it directly.
           */

          if (!assignment) {

            this.loadAssignmentByIdForEdit(
              assignmentId,
              timetable
            );

            return;
          }


          /*
           * Make sure the existing assignment is available
           * in the dropdown even when inactive.
           */

          this.addAssignmentToDropdown(
            assignment
          );


          /*
           * IMPORTANT:
           * Patch the form only AFTER the assignment has
           * been added to the dropdown.
           */

          this.patchForm(
            timetable
          );


          this.loading = false;
          this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            '[TeacherTimetable] Error loading assignments:',
            error
          );


          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            error?.message ??
            'Unable to load teacher subject assignments.';

        }

      });

  }
  private loadAssignmentByIdForEdit(
    assignmentId: number,
    timetable: TeacherTimetable
  ): void {

    this.assignmentService
      .getAssignmentById(assignmentId)
      .subscribe({

        next: assignment => {

          console.log(
            '[TeacherTimetable] Assignment by ID:',
            assignment
          );


          if (!assignment) {

            this.loading = false;

            this.errorMessage =
              'Teacher Subject Assignment could not be found.';

            return;
          }


          /*
           * Add it to both collections.
           */

          this.assignments = [
            ...this.assignments,
            assignment
          ];


          this.addAssignmentToDropdown(
            assignment
          );


          /*
           * Patch after assignment is available.
           */

          this.patchForm(
            timetable
          );


          this.loading = false;

        },

        error: error => {

          console.error(
            '[TeacherTimetable] Error loading assignment:',
            error
          );


          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            error?.message ??
            'Unable to load Teacher Subject Assignment.';

        }

      });

  }

  // =========================================================
  // ORGANIZATION FILTER
  // =========================================================

  private filterOrganizationAssignments(
    assignments: TeacherSubjectAssignment[]
  ): TeacherSubjectAssignment[] {

    return assignments.filter(
      assignment => {

        /*
         * The application currently uses organization 1.
         */

        return Number(
          assignment.organizationId
        ) === this.organizationId;

      }
    );

  }


  // =========================================================
  // LOAD EXISTING ASSIGNMENT
  // =========================================================

  private loadExistingAssignmentAndPatch(
    timetable: TeacherTimetable
  ): void {

    const assignmentId =
      Number(
        timetable.teacherSubjectAssignmentId
      );


    /*
     * Try to find the assignment in the assignments
     * already loaded.
     */

    const existingAssignment =
      this.assignments.find(
        assignment =>
          Number(assignment.id) ===
          assignmentId
      );


    if (existingAssignment) {

      /*
       * Existing assignment may be inactive.
       *
       * It must still be available while editing an
       * existing timetable.
       */

      this.addAssignmentToDropdown(
        existingAssignment
      );


      this.patchForm(
        timetable
      );


      this.loading = false;

      return;
    }


    /*
     * Assignment was not returned by getAssignments().
     *
     * Load the exact assignment referenced by the timetable.
     */

    this.assignmentService
      .getAssignmentById(assignmentId)
      .pipe(
        catchError(error => {

          console.error(
            '[TeacherTimetable] Unable to load current assignment:',
            error
          );

          return of(null);

        })
      )
      .subscribe({

        next: assignment => {

          if (assignment) {

            console.log(
              '[TeacherTimetable] Current assignment loaded:',
              assignment
            );


            this.addAssignmentToCollections(
              assignment
            );

          }


          /*
           * Patch the timetable after the assignment has
           * been loaded/added.
           */

          this.patchForm(
            timetable
          );


          this.loading = false;

        },

        error: error => {

          console.error(
            '[TeacherTimetable] Assignment loading error:',
            error
          );


          /*
           * Even if assignment lookup fails, patch the
           * timetable so the remaining edit fields load.
           */

          this.patchForm(
            timetable
          );


          this.loading = false;

          this.errorMessage =
            'Unable to load the Teacher Subject Assignment.';

        }

      });

  }


  // =========================================================
  // ADD ASSIGNMENT
  // =========================================================

  private addAssignmentToCollections(
    assignment: TeacherSubjectAssignment
  ): void {

    const assignmentExists =
      this.assignments.some(
        item =>
          Number(item.id) ===
          Number(assignment.id)
      );


    if (!assignmentExists) {

      this.assignments = [
        ...this.assignments,
        assignment
      ];

    }


    this.addAssignmentToDropdown(
      assignment
    );

  }


  // =========================================================
  // ADD TO DROPDOWN
  // =========================================================

  private addAssignmentToDropdown(
    assignment: TeacherSubjectAssignment
  ): void {

    const exists =
      this.activeAssignments.some(
        item =>
          Number(item.id) ===
          Number(assignment.id)
      );


    if (!exists) {

      this.activeAssignments = [
        ...this.activeAssignments,
        assignment
      ];

    }

  }


  // =========================================================
  // PATCH FORM
  // =========================================================

  private patchForm(
    timetable: TeacherTimetable
  ): void {

    this.timetableForm.patchValue({

      teacherSubjectAssignmentId:
        Number(
          timetable.teacherSubjectAssignmentId
        ),

      dayOfWeek:
        timetable.dayOfWeek,

      startTime:
        this.normalizeTime(
          timetable.startTime
        ),

      endTime:
        this.normalizeTime(
          timetable.endTime
        ),

      roomNumber:
        timetable.roomNumber ?? '',

      active:
        timetable.active

    });


    console.log(
      '[TeacherTimetable] Form value:',
      this.timetableForm.getRawValue()
    );
    this.cdr.detectChanges();
  }


  // =========================================================
  // TIME NORMALIZATION
  // =========================================================

  private normalizeTime(
    time: string | null | undefined
  ): string {

    if (!time) {
      return '';
    }


    return time.substring(
      0,
      5
    );

  }


  // =========================================================
  // ASSIGNMENT CHANGE
  // =========================================================

  onAssignmentChange(): void {

    const assignment =
      this.getSelectedAssignment();


    if (!assignment) {

      this.errorMessage = '';

      return;
    }


    /*
     * An inactive assignment is allowed to remain selected
     * when editing an existing timetable.
     *
     * If the user selects an inactive assignment manually
     * while creating, show a warning.
     */

    if (
      !assignment.active &&
      !this.isEditMode
    ) {

      this.errorMessage =
        'The selected Teacher Subject Assignment is inactive.';

      return;
    }


    this.errorMessage = '';

  }


  // =========================================================
  // SELECTED ASSIGNMENT
  // =========================================================

  getSelectedAssignment():
    TeacherSubjectAssignment | null {

    const assignmentId =
      Number(
        this.timetableForm.get(
          'teacherSubjectAssignmentId'
        )?.value
      );


    if (
      !assignmentId ||
      Number.isNaN(assignmentId)
    ) {

      return null;

    }


    return (
      this.assignments.find(
        assignment =>
          Number(assignment.id) ===
          assignmentId
      ) ?? null
    );

  }


  // =========================================================
  // DISPLAY HELPERS
  // =========================================================

  getTeacherName(
    assignment: TeacherSubjectAssignment
  ): string {

    return (
      assignment.teacherName ??
      'N/A'
    );

  }


  getSubjectName(
    assignment: TeacherSubjectAssignment
  ): string {

    return (
      assignment.subjectName ??
      'N/A'
    );

  }


  getClassName(
    assignment: TeacherSubjectAssignment
  ): string {

    return (
      assignment.classRoomName ??
      'N/A'
    );

  }


  getSectionName(
    assignment: TeacherSubjectAssignment
  ): string {

    return (
      assignment.sectionName ??
      'N/A'
    );

  }


  getAcademicSessionName(
    assignment: TeacherSubjectAssignment
  ): string {

    return (
      assignment.academicSessionName ??
      'N/A'
    );

  }


  // =========================================================
  // VALIDATION
  // =========================================================

  isFieldInvalid(
    fieldName: string
  ): boolean {

    const field =
      this.timetableForm.get(
        fieldName
      );


    return !!(
      field &&
      field.invalid &&
      (
        field.dirty ||
        field.touched
      )
    );

  }


  getFieldError(
    fieldName: string
  ): string {

    const field =
      this.timetableForm.get(
        fieldName
      );


    if (
      !field ||
      !field.errors
    ) {

      return '';

    }


    if (
      field.errors['required']
    ) {

      switch (fieldName) {

        case 'teacherSubjectAssignmentId':
          return 'Teacher Subject Assignment is required.';

        case 'dayOfWeek':
          return 'Day is required.';

        case 'startTime':
          return 'Start time is required.';

        case 'endTime':
          return 'End time is required.';

        default:
          return 'This field is required.';

      }

    }


    if (
      field.errors['maxlength']
    ) {

      return 'Room number cannot exceed 50 characters.';

    }


    return '';

  }


  // =========================================================
  // TIME VALIDATION
  // =========================================================

  isTimeRangeInvalid(): boolean {

    const startTime =
      this.timetableForm.get(
        'startTime'
      )?.value;


    const endTime =
      this.timetableForm.get(
        'endTime'
      )?.value;


    if (
      !startTime ||
      !endTime
    ) {

      return false;

    }


    return startTime >= endTime;

  }


  // =========================================================
  // SUBMIT
  // =========================================================

  onSubmit(): void {

    this.errorMessage = '';

    this.successMessage = '';


    this.timetableForm.markAllAsTouched();


    if (
      this.timetableForm.invalid
    ) {

      return;

    }


    if (
      this.isTimeRangeInvalid()
    ) {

      this.errorMessage =
        'End time must be later than start time.';

      return;

    }


    const assignment =
      this.getSelectedAssignment();


    if (!assignment) {

      this.errorMessage =
        'Please select a valid Teacher Subject Assignment.';

      return;

    }


    /*
     * IMPORTANT:
     *
     * When editing an existing timetable, an assignment
     * may have become inactive after the timetable was created.
     *
     * Therefore:
     *
     * CREATE  -> inactive assignment NOT allowed
     * EDIT    -> existing inactive assignment allowed
     */

    if (
      !this.isEditMode &&
      !assignment.active
    ) {

      this.errorMessage =
        'The selected Teacher Subject Assignment is inactive.';

      return;

    }


    const formValue =
      this.timetableForm.getRawValue();


    this.submitting = true;


    if (this.isEditMode) {

      this.updateTimetable(
        formValue
      );

    } else {

      this.createTimetable(
        formValue
      );

    }

  }


  // =========================================================
  // CREATE
  // =========================================================

  private createTimetable(
    formValue: any
  ): void {

    const request:
      TeacherTimetableRequest = {

      teacherSubjectAssignmentId:
        Number(
          formValue.teacherSubjectAssignmentId
        ),

      dayOfWeek:
        formValue.dayOfWeek as DayOfWeek,

      startTime:
        formValue.startTime,

      endTime:
        formValue.endTime,

      roomNumber:
        formValue.roomNumber?.trim() ||
        null

    };


    this.timetableService
      .createTimetable(
        request
      )
      .subscribe({

        next: () => {

          this.submitting = false;
          this.cdr.detectChanges();
          this.successMessage = `${this.timetableModeLabel} created successfully.`;


          setTimeout(() => {

            this.router.navigate([this.timetableBaseRoute]);

          }, 600);

        },


        error: error => {

          console.error(
            'Error creating timetable:',
            error
          );


          this.submitting = false;
          this.cdr.detectChanges();
          this.errorMessage =
            this.getApiErrorMessage(
              error,
              'Unable to create teacher timetable.'
            );

        }

      });

  }


  // =========================================================
  // UPDATE
  // =========================================================

  private updateTimetable(
    formValue: any
  ): void {

    if (!this.timetableId) {

      this.submitting = false;

      this.errorMessage =
        'Invalid timetable ID.';

      return;

    }


    const request:
      TeacherTimetableUpdateRequest = {

      teacherSubjectAssignmentId:
        Number(
          formValue.teacherSubjectAssignmentId
        ),

      dayOfWeek:
        formValue.dayOfWeek as DayOfWeek,

      startTime:
        formValue.startTime,

      endTime:
        formValue.endTime,

      roomNumber:
        formValue.roomNumber?.trim() ||
        null,

      active:
        formValue.active === true

    };


    console.log(
      '[TeacherTimetable] Update request:',
      request
    );


    this.timetableService
      .updateTimetable(
        this.timetableId,
        request
      )
      .subscribe({

        next: () => {

          this.submitting = false;

          this.successMessage = `${this.timetableModeLabel} updated successfully.`;


          setTimeout(() => {

            this.router.navigate([this.timetableBaseRoute]);

          }, 600);

        },


        error: error => {

          console.error(
            'Error updating timetable:',
            error
          );


          this.submitting = false;

          this.errorMessage =
            this.getApiErrorMessage(
              error,
              'Unable to update teacher timetable.'
            );

        }

      });

  }


  // =========================================================
  // API ERROR
  // =========================================================

  private getApiErrorMessage(
    error: any,
    defaultMessage: string
  ): string {

    if (
      error?.error?.message
    ) {

      return error.error.message;

    }


    if (
      error?.error?.error
    ) {

      return error.error.error;

    }


    if (
      typeof error?.error === 'string'
    ) {

      return error.error;

    }


    if (
      error?.message
    ) {

      return error.message;

    }


    return defaultMessage;

  }


  // =========================================================
  // CANCEL
  // =========================================================

  cancel(): void {

    this.router.navigate([this.timetableBaseRoute]);

  }


  // =========================================================
  // FORM TITLE
  // =========================================================

  get pageTitle(): string {
    return `${this.isEditMode ? 'Edit' : 'Create'} ${this.timetableModeLabel}`;
  }


  get pageDescription(): string {
    if (this.isRoomTimetableMode) {
      return this.isEditMode
        ? 'Update the room schedule and assigned class, subject and teacher.'
        : 'Create a room schedule using an existing teacher subject assignment.';
    }
    if (this.isClassTimetableMode) {
      return this.isEditMode
        ? 'Update the class timetable schedule.'
        : 'Create a timetable entry for a class and section.';
    }
    return this.isEditMode
      ? 'Update the teacher timetable schedule.'
      : 'Create a timetable entry for a teacher subject assignment.';
  }


  get submitButtonText(): string {

    if (this.submitting) {

      return this.isEditMode
        ? 'Updating...'
        : 'Creating...';

    }


    return this.isEditMode
      ? 'Update Timetable'
      : 'Create Timetable';

  }

}
