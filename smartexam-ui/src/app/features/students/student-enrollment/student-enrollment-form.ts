import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';

import { FormsModule } from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { MatIconModule } from '@angular/material/icon';

import {
  StudentEnrollmentRecord,
  StudentEnrollmentRequest
} from './student-enrollment.model';

import {
  StudentEnrollmentService
} from './student-enrollment.service';

import {
  AcademicSession
} from '../academic-session.model';

import {
  AcademicSessionService
} from '../academic-session.service';

import {
  ClassRoom
} from '../class-room.model';

import {
  ClassRoomService
} from '../class-room.service';

import {
  Section
} from '../section.model';

import {
  SectionService
} from '../section.service';

import {
  Student
} from '../student.model';

import {
  StudentService
} from '../student.service';


@Component({
  selector: 'app-student-enrollment-form',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],

  templateUrl:
    './student-enrollment-form.html',

  styleUrl:
    './student-enrollment-form.css'
})
export class StudentEnrollmentForm
  implements OnInit {


  // =====================================================
  // SERVICES
  // =====================================================

     private readonly route =
       inject(ActivatedRoute);

     private readonly router =
       inject(Router);

     private readonly enrollmentService =
       inject(StudentEnrollmentService);

     private readonly academicSessionService =
       inject(AcademicSessionService);

     private readonly classRoomService =
       inject(ClassRoomService);

     private readonly sectionService =
       inject(SectionService);

    private readonly studentService =
      inject(StudentService);

     private readonly cdr =
       inject(ChangeDetectorRef);
  // =====================================================
  // MODE
  // =====================================================

  isEditMode = false;

  enrollmentId: number | null = null;


    // =====================================================
    // MASTER DATA
    // =====================================================

    academicSessions: AcademicSession[] = [];

    classRooms: ClassRoom[] = [];

    allSections: Section[] = [];

    sections: Section[] = [];

    students: Student[] = [];

  // =====================================================
  // FORM MODEL
  // =====================================================

  enrollment: StudentEnrollmentRecord = {

    id: 0,

    studentId: 0,

    organizationId: 0,

    academicSessionId: 0,

    classRoomId: 0,

    sectionId: 0,

    rollNo: '',

    admissionDate: '',

     enrollmentStatus: 'ACTIVE',

    active: true
  };


  // =====================================================
  // UI STATE
  // =====================================================

  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';


  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {

    this.route.paramMap.subscribe(params => {

      const id = params.get('id');


      // ===================================================
      // EDIT MODE
      // ===================================================

      if (id) {

        const parsedId = Number(id);

        if (
          !Number.isFinite(parsedId) ||
          parsedId <= 0
        ) {

          this.errorMessage =
            'Invalid enrollment ID.';

          return;
        }

        this.enrollmentId = parsedId;

        this.isEditMode = true;


        // Load dropdown/master data
        this.loadMasterData();


        // Load existing enrollment
        this.loadEnrollment();

        return;
      }


      // ===================================================
      // CREATE MODE
      // ===================================================

      this.enrollmentId = null;

      this.isEditMode = false;

      this.loadMasterData();

    });

  }

loadMasterData(): void {

    // =====================================================
    // STUDENTS
    // =====================================================

    this.loadStudents();

  // =====================================================
  // ACADEMIC SESSIONS
  // =====================================================

  this.academicSessionService
    .getAcademicSessions()
    .subscribe({

      next: response => {

        console.log(
          'Academic Sessions:',
          response
        );

        this.academicSessions =
          response.filter(
            session => session.active
          );

        this.cdr.detectChanges();

      },

      error: error => {

        console.error(
          'Failed to load academic sessions:',
          error
        );

      }

    });


  // =====================================================
  // CLASS ROOMS
  // =====================================================

  this.classRoomService
    .getClassRooms()
    .subscribe({

      next: response => {

        console.log(
          'Class Rooms:',
          response
        );

        this.classRooms =
          response.filter(
            classRoom => classRoom.active
          );

        this.cdr.detectChanges();

      },

      error: error => {

        console.error(
          'Failed to load class rooms:',
          error
        );

      }

    });


  // =====================================================
  // SECTIONS
  // =====================================================

  this.sectionService
    .getSections()
    .subscribe({

      next: response => {

        console.log(
          'Sections:',
          response
        );

        this.allSections =
          response.filter(
            section => section.active
          );

        this.updateSections();

        this.cdr.detectChanges();

      },

      error: error => {

        console.error(
          'Failed to load sections:',
          error
        );

      }

    });

}

    updateSections(): void {

      const classRoomId =
        Number(this.enrollment.classRoomId);


      if (!classRoomId) {

        this.sections = [];

        return;
      }


      this.sections =
        this.allSections.filter(
          section =>
            Number(section.classRoomId) ===
            classRoomId
        );

    }
  // =====================================================
  // LOAD ENROLLMENT
  // =====================================================

  loadEnrollment(): void {

    if (!this.enrollmentId) {
      return;
    }

    this.loading = true;

    this.errorMessage = '';

    this.enrollmentService
      .getEnrollmentById(this.enrollmentId)
      .subscribe({

        next: response => {

          console.log(
            'Enrollment API Response:',
            response
          );

          this.enrollment = response;


          console.log(
            'Student:',
            this.enrollment.studentName
          );

          console.log(
            'Academic Session ID:',
            this.enrollment.academicSessionId
          );

          console.log(
            'Class Room ID:',
            this.enrollment.classRoomId
          );

          console.log(
            'Section ID:',
            this.enrollment.sectionId
          );

          console.log(
            'Roll No:',
            this.enrollment.rollNo
          );

          console.log(
            'Admission Date:',
            this.enrollment.admissionDate
          );


          // =================================================
          // FILTER SECTIONS FOR EXISTING CLASS
          // =================================================

          this.updateSections();


          this.loading = false;

          this.cdr.detectChanges();

        },

        error: error => {

          console.error(
            'Failed to load enrollment:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to load student enrollment.';

          this.cdr.detectChanges();

        }

      });
  }


  // =====================================================
  // SAVE
  // =====================================================

  save(): void {

    if (this.saving) {
      return;
    }


    this.errorMessage = '';

    this.successMessage = '';


    if (!this.validateForm()) {
      return;
    }


   const request: StudentEnrollmentRequest = {
     studentId: this.enrollment.studentId,
     academicSessionId: this.enrollment.academicSessionId,
     classRoomId: this.enrollment.classRoomId,
     sectionId: this.enrollment.sectionId,
     rollNo: this.enrollment.rollNo??'',
     admissionDate: this.enrollment.admissionDate ?? '',
     enrollmentStatus: this.enrollment.enrollmentStatus
   };
    this.saving = true;


    // =================================================
    // UPDATE
    // =================================================

    if (
      this.isEditMode &&
      this.enrollmentId
    ) {

      this.enrollmentService
        .updateEnrollment(
          this.enrollmentId,
          request
        )
        .subscribe({

          next: response => {

            console.log(
              'Enrollment updated:',
              response
            );


            this.saving = false;


            this.router.navigate([
              '/students/enrollment'
            ]);
          },


          error: error => {

            console.error(
              'Failed to update enrollment:',
              error
            );


            this.saving = false;

            this.errorMessage =
              error?.error?.message ??
              'Unable to update enrollment.';


            this.cdr.detectChanges();
          }

        });


      return;
    }


    // =================================================
    // CREATE
    // =================================================

    this.enrollmentService
      .createEnrollment(request)
      .subscribe({

        next: response => {

          console.log(
            'Enrollment created:',
            response
          );


          this.saving = false;


          this.router.navigate([
            '/students/enrollment'
          ]);
        },


        error: error => {

          console.error(
            'Failed to create enrollment:',
            error
          );


          this.saving = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to create enrollment.';


          this.cdr.detectChanges();
        }

      });
  }


  // =====================================================
  // VALIDATION
  // =====================================================

  validateForm(): boolean {

    if (!this.enrollment.studentId) {

      this.errorMessage =
        'Please select a student.';

      return false;
    }


    if (
      !this.enrollment.academicSessionId
    ) {

      this.errorMessage =
        'Please select an academic session.';

      return false;
    }


    if (
      !this.enrollment.classRoomId
    ) {

      this.errorMessage =
        'Please select a class.';

      return false;
    }


    if (
      !this.enrollment.sectionId
    ) {

      this.errorMessage =
        'Please select a section.';

      return false;
    }


    if (
      !this.enrollment.rollNo?.trim()
    ) {

      this.errorMessage =
        'Please enter roll number.';

      return false;
    }


    if (
      !this.enrollment.admissionDate
    ) {

      this.errorMessage =
        'Please select admission date.';

      return false;
    }


    return true;
  }


  // =====================================================
  // CANCEL
  // =====================================================

  cancel(): void {

    this.router.navigate([
      '/students/enrollment'
    ]);
  }


  // =====================================================
  // PAGE TITLE
  // =====================================================

  get pageTitle(): string {

    return this.isEditMode
      ? 'Edit Student Enrollment'
      : 'Enroll Student';
  }


  get pageDescription(): string {

    return this.isEditMode

      ? 'Update the student academic enrollment details'

      : 'Create a new student academic enrollment';
  }


  get submitButtonText(): string {

    if (this.saving) {

      return this.isEditMode
        ? 'Updating...'
        : 'Enrolling...';
    }


    return this.isEditMode
      ? 'Update Enrollment'
      : 'Enroll Student';
  }

  onClassChange(classRoomId: number): void {

    const selectedClassRoomId =
      Number(classRoomId);

    this.enrollment.classRoomId =
      selectedClassRoomId;

    if (!selectedClassRoomId) {

      this.sections = [];

      this.enrollment.sectionId = 0;

      return;
    }

    this.sections =
      this.allSections.filter(
        section =>
          Number(section.classRoomId) ===
          selectedClassRoomId
      );

    // Only reset section if the current section
    // doesn't belong to the selected class.
    const sectionExists =
      this.sections.some(
        section =>
          Number(section.id) ===
          Number(this.enrollment.sectionId)
      );

    if (!sectionExists) {
      this.enrollment.sectionId = 0;
    }

    this.cdr.detectChanges();
  }

  // =====================================================
  // STUDENTS
  // =====================================================

  loadStudents(): void {

    this.studentService
      .getStudents(0, 1000)
      .subscribe({

        next: response => {

          console.log(
            'Students:',
            response
          );

          this.students =
            response.content.filter(
              student => student.active
            );

          this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            'Failed to load students:',
            error
          );

          this.students = [];

          this.errorMessage =
            'Unable to load students.';

          this.cdr.detectChanges();
        }

      });
  }

}
