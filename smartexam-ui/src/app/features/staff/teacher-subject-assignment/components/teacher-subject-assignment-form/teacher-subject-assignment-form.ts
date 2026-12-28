import { CommonModule } from '@angular/common';
import { Component, OnInit, inject,ChangeDetectorRef } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';

import {
  TeacherSubjectAssignment,
  TeacherSubjectAssignmentRequest,
  TeacherSubjectAssignmentUpdateRequest
} from '../../models/teacher-subject-assignment.model';

import { TeacherSubjectAssignmentService } from '../../services/teacher-subject-assignment.service';

import { TeacherService } from '../../../teacher/services/teacher.service';
import { Teacher } from '../../../teacher/models/teacher.model';

import { SubjectService } from '../../../../academics/subject/services/subject.service';
import { Subject } from '../../../../academics/subject/models/subject.model';

import { AcademicSessionService } from '../../../../institution/academic-session/academic-session.service';
import { AcademicSession } from '../../../../institution/academic-session/academic-session.model';

import { ClassRoomService } from '../../../../academics/class-room/services/class-room.service';
import { ClassRoom } from '../../../../academics/class-room/models/class-room.model';

import { SectionService } from '../../../../academics/section/services/section.service';
import { Section } from '../../../../academics/section/models/section.model';


@Component({
  selector: 'app-teacher-subject-assignment-form',
  standalone: true,

  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],

  templateUrl: './teacher-subject-assignment-form.html',
  styleUrl: './teacher-subject-assignment-form.scss'
})
export class TeacherSubjectAssignmentFormComponent
  implements OnInit {


  // =========================================================
  // SERVICES
  // =========================================================

  private readonly fb = inject(FormBuilder);

  private readonly router = inject(Router);

  private readonly route = inject(ActivatedRoute);

  private readonly assignmentService =
    inject(TeacherSubjectAssignmentService);

  private readonly teacherService =
    inject(TeacherService);

  private readonly subjectService =
    inject(SubjectService);

  private readonly academicSessionService =
    inject(AcademicSessionService);

  private readonly classRoomService =
    inject(ClassRoomService);

  private readonly sectionService =
    inject(SectionService);
  private readonly cdr = inject(ChangeDetectorRef);

  // =========================================================
  // FORM
  // =========================================================

  /*
   * IMPORTANT:
   * Initialize the FormGroup immediately.
   *
   * This prevents:
   *
   * NG01052: formGroup expects a FormGroup instance
   */
  assignmentForm: FormGroup = this.createForm();


  // =========================================================
  // STATE
  // =========================================================

  assignmentId: number | null = null;

  isEditMode = false;

  loading = true;

  submitting = false;

  errorMessage = '';

  successMessage = '';


  // =========================================================
  // DROPDOWN DATA
  // =========================================================

  teachers: Teacher[] = [];

  subjects: Subject[] = [];

  academicSessions: AcademicSession[] = [];

  classRooms: ClassRoom[] = [];

  sections: Section[] = [];


  availableClassRooms: ClassRoom[] = [];

  availableSections: Section[] = [];


  // =========================================================
  // GETTERS
  // =========================================================

  get pageTitle(): string {

    return this.isEditMode
      ? 'Edit Teacher Subject Assignment'
      : 'Create Teacher Subject Assignment';
  }


  get submitButtonText(): string {

    return this.isEditMode
      ? 'Update Assignment'
      : 'Create Assignment';
  }


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    const id =
      Number(
        this.route.snapshot.paramMap.get('id')
      );


    if (id && !Number.isNaN(id)) {

      this.assignmentId = id;

      this.isEditMode = true;

    } else {

      this.assignmentId = null;

      this.isEditMode = false;
    }


    this.loadFormData();
  }


  // =========================================================
  // CREATE FORM
  // =========================================================

  private createForm(): FormGroup {

    return this.fb.group({

      teacherId: [
        null,
        Validators.required
      ],

      subjectId: [
        null,
        Validators.required
      ],

      academicSessionId: [
        null,
        Validators.required
      ],

      classRoomId: [
        null,
        Validators.required
      ],

      sectionId: [
        null,
        Validators.required
      ],

      classTeacher: [
        false
      ],

      active: [
        true
      ]

    });
  }


  // =========================================================
  // LOAD FORM DATA
  // =========================================================

  private loadFormData(): void {

    this.loading = true;

    this.errorMessage = '';


    forkJoin({

      teachers:
        this.teacherService.getTeachers(),

      subjects:
        this.subjectService.getSubjects(),

      academicSessions:
        this.academicSessionService.getAcademicSessions(),

      classRooms:
        this.classRoomService.getClassRooms(),

      sections:
        this.sectionService.getSections()

    }).subscribe({

      next: (data) => {

        // The backend APIs already return records belonging to the
        // authenticated organization. Do not compare them with a
        // hard-coded organization ID here.
        this.teachers =
          (data.teachers ?? []).filter(
            teacher => teacher.active === true
          );

        this.subjects =
          (data.subjects ?? []).filter(
            subject => subject.active === true
          );

        this.academicSessions =
          (data.academicSessions ?? []).filter(
            session => session.active === true
          );

        this.classRooms =
          (data.classRooms ?? []).filter(
            classRoom => classRoom.active === true
          );

        this.sections =
          (data.sections ?? []).filter(
            section => section.active === true
          );


        if (this.isEditMode && this.assignmentId) {

          this.loadAssignment(
            this.assignmentId
          );

        } else {

          this.loading = false;
          this.cdr.detectChanges();
        }

      },

      error: (error) => {

        console.error(
          'Error loading teacher subject assignment data:',
          error
        );

        this.loading = false;
        this.cdr.detectChanges();

        this.errorMessage =
          error?.error?.message ??
          'Unable to load assignment data. Please try again.';
      }

    });
  }


  // =========================================================
  // LOAD EXISTING ASSIGNMENT
  // =========================================================

  private loadAssignment(id: number): void {

    this.assignmentService
      .getAssignmentById(id)
      .subscribe({

        next: (assignment) => {

          this.populateForm(
            assignment
          );

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Error loading assignment:',
            error
          );

          this.loading = false;
          this.cdr.detectChanges();
          this.errorMessage =
            error?.error?.message ??
            'Unable to load the assignment.';
        }

      });
  }


  // =========================================================
  // POPULATE FORM
  // =========================================================

  private populateForm(
    assignment: TeacherSubjectAssignment
  ): void {

    this.assignmentForm.patchValue({

      teacherId:
        assignment.teacherId,

      subjectId:
        assignment.subjectId,

      academicSessionId:
        assignment.academicSessionId,

      classRoomId:
        assignment.classRoomId,

      sectionId:
        assignment.sectionId,

      classTeacher:
        assignment.classTeacher ?? false,

      active:
        assignment.active ?? true

    });


    this.updateAvailableClassRooms(
      assignment.academicSessionId
    );


    this.updateAvailableSections(
      assignment.classRoomId
    );
  }


  // =========================================================
  // ACADEMIC SESSION CHANGE
  // =========================================================

  onAcademicSessionChange(): void {

    const academicSessionId =
      Number(
        this.assignmentForm.get(
          'academicSessionId'
        )?.value
      ) || null;


    this.assignmentForm.patchValue({

      classRoomId: null,

      sectionId: null

    });


    this.availableSections = [];


    if (!academicSessionId) {

      this.availableClassRooms = [];

      return;
    }


    this.updateAvailableClassRooms(
      academicSessionId
    );
  }


  // =========================================================
  // CLASS CHANGE
  // =========================================================

  onClassChange(): void {

    const classRoomId =
      Number(
        this.assignmentForm.get(
          'classRoomId'
        )?.value
      ) || null;


    this.assignmentForm.patchValue({

      sectionId: null

    });


    if (!classRoomId) {

      this.availableSections = [];

      return;
    }


    this.updateAvailableSections(
      classRoomId
    );
  }


  // =========================================================
  // FILTER CLASSES
  // =========================================================

  private updateAvailableClassRooms(
    academicSessionId: number
  ): void {

    this.availableClassRooms =
      this.classRooms.filter(

        classRoom =>

          Number(
            classRoom.academicSessionId
          ) === academicSessionId &&

          classRoom.active === true

      );
  }


  // =========================================================
  // FILTER SECTIONS
  // =========================================================

  private updateAvailableSections(
    classRoomId: number
  ): void {

    this.availableSections =
      this.sections.filter(

        section =>

          Number(
            section.classRoomId
          ) === classRoomId &&

          section.active === true

      );
  }


  // =========================================================
  // TEACHER FULL NAME
  // =========================================================

  getTeacherFullName(
    teacher: Teacher
  ): string {

    return [
      teacher.firstName,
      teacher.lastName
    ]
      .filter(Boolean)
      .join(' ');
  }


  // =========================================================
  // SUBMIT
  // =========================================================

  onSubmit(): void {

    this.errorMessage = '';

    this.successMessage = '';


    if (this.assignmentForm.invalid) {

      this.assignmentForm.markAllAsTouched();

      return;
    }


    this.submitting = true;


    if (this.isEditMode && this.assignmentId) {

      this.updateAssignment();

    } else {

      this.createAssignment();

    }
  }


  // =========================================================
  // CREATE
  // =========================================================

  private createAssignment(): void {

    const formValue =
      this.assignmentForm.getRawValue();


    const request:
      TeacherSubjectAssignmentRequest = {

      teacherId:
        Number(formValue.teacherId),

      subjectId:
        Number(formValue.subjectId),

      classRoomId:
        Number(formValue.classRoomId),

      sectionId:
        Number(formValue.sectionId),

      academicSessionId:
        Number(formValue.academicSessionId),

      classTeacher:
        formValue.classTeacher === true
    };


    console.log(
      'Creating Teacher Subject Assignment:',
      request
    );


    this.assignmentService
      .createAssignment(request)
      .subscribe({

        next: () => {

          this.submitting = false;

          this.successMessage =
            'Teacher subject assignment created successfully.';


          setTimeout(() => {

            this.router.navigate([
              '/staff/teacher-subject-assignments'
            ]);

          }, 700);
        },

        error: (error) => {

          this.submitting = false;

          this.handleSubmitError(
            error,
            'Unable to create teacher subject assignment.'
          );
        }

      });
  }


  // =========================================================
  // UPDATE
  // =========================================================

  private updateAssignment(): void {

    if (!this.assignmentId) {

      this.submitting = false;

      return;
    }


    const formValue =
      this.assignmentForm.getRawValue();


    const request:
      TeacherSubjectAssignmentUpdateRequest = {

      teacherId:
        Number(formValue.teacherId),

      subjectId:
        Number(formValue.subjectId),

      classRoomId:
        Number(formValue.classRoomId),

      sectionId:
        Number(formValue.sectionId),

      academicSessionId:
        Number(formValue.academicSessionId),

      classTeacher:
        formValue.classTeacher === true,

      active:
        formValue.active === true
    };


    console.log(
      'Updating Teacher Subject Assignment:',
      request
    );


    this.assignmentService
      .updateAssignment(
        this.assignmentId,
        request
      )
      .subscribe({

        next: () => {

          this.submitting = false;

          this.successMessage =
            'Teacher subject assignment updated successfully.';


          setTimeout(() => {

            this.router.navigate([
              '/staff/teacher-subject-assignments'
            ]);

          }, 700);
        },

        error: (error) => {

          this.submitting = false;

          this.handleSubmitError(
            error,
            'Unable to update teacher subject assignment.'
          );
        }

      });
  }


  // =========================================================
  // FIELD VALIDATION
  // =========================================================

  isFieldInvalid(
    fieldName: string
  ): boolean {

    const control =
      this.assignmentForm.get(fieldName);


    return !!(
      control &&
      control.invalid &&
      (control.touched || control.dirty)
    );
  }


  // =========================================================
  // FIELD ERROR
  // =========================================================

  getFieldError(
    fieldName: string
  ): string {

    const control =
      this.assignmentForm.get(fieldName);


    if (!control || !control.errors) {

      return '';
    }


    if (control.errors['required']) {

      switch (fieldName) {

        case 'teacherId':
          return 'Teacher is required.';

        case 'subjectId':
          return 'Subject is required.';

        case 'academicSessionId':
          return 'Academic session is required.';

        case 'classRoomId':
          return 'Class is required.';

        case 'sectionId':
          return 'Section is required.';

        default:
          return 'This field is required.';
      }
    }


    return 'Invalid value.';
  }


  // =========================================================
  // SUBMIT ERROR
  // =========================================================

  private handleSubmitError(
    error: any,
    defaultMessage: string
  ): void {

    console.error(
      'Teacher Subject Assignment error:',
      error
    );


    if (error?.error?.message) {

      this.errorMessage =
        error.error.message;

      return;
    }


    if (typeof error?.error === 'string') {

      this.errorMessage =
        error.error;

      return;
    }


    this.errorMessage =
      defaultMessage;
  }


  // =========================================================
  // CANCEL
  // =========================================================

  cancel(): void {

    this.router.navigate([
      '/staff/teacher-subject-assignments'
    ]);
  }

}
