import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { MatIconModule } from '@angular/material/icon';

import {
  ClassSubject,
  ClassSubjectRequest,
  ClassSubjectUpdateRequest
} from '../../models/class-subject.model';

import { ClassSubjectService } from '../../services/class-subject.service';
import { AuthService } from '../../../../../core/auth/auth';

import {
  AcademicSession
} from '../../../../institution/academic-session/academic-session.model';

import {
  AcademicSessionService
} from '../../../../institution/academic-session/academic-session.service';

import {
  ClassRoom
} from '../../../class-room/models/class-room.model';

import {
  ClassRoomService
} from '../../../class-room/services/class-room.service';

import {
  Subject
} from '../../../subject/models/subject.model';

import {
  SubjectService
} from '../../../subject/services/subject.service';


@Component({
  selector: 'app-class-subject-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './class-subject-form.html',
  styleUrl: './class-subject-form.scss'
})
export class ClassSubjectFormComponent implements OnInit {

  private readonly classSubjectService = inject(ClassSubjectService);
  private readonly authService = inject(AuthService);
  private readonly academicSessionService = inject(AcademicSessionService);
  private readonly classRoomService = inject(ClassRoomService);
  private readonly subjectService = inject(SubjectService);

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);


  // ============================================================
  // CONSTANTS
  // ============================================================

  organizationId: number | null = null;


  // ============================================================
  // STATE
  // ============================================================

  isEditMode = false;

  classSubjectId: number | null = null;

  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';


  // ============================================================
  // DROPDOWN DATA
  // ============================================================

  academicSessions: AcademicSession[] = [];

  classRooms: ClassRoom[] = [];

  subjects: Subject[] = [];


  // ============================================================
  // FORM MODEL
  // ============================================================

  classSubject: ClassSubject = {
    id: 0,
    organizationId: this.organizationId!,

    academicSessionId: 0,

    classRoomId: 0,

    subjectId: 0,

    active: true
  };


  // ============================================================
  // PAGE TITLE
  // ============================================================

  get pageTitle(): string {
    return this.isEditMode
      ? 'Edit Class Subject'
      : 'Create Class Subject';
  }


  // ============================================================
  // INIT
  // ============================================================

  ngOnInit(): void {
    const user = this.authService.getUser();
    const organizationId = Number(user?.organizationId);

    if (!user?.userId || !Number.isInteger(organizationId) || organizationId <= 0) {
      this.errorMessage = 'Your organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = organizationId;
    this.classSubject.organizationId = organizationId;

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {

      this.isEditMode = true;
      this.classSubjectId = Number(id);

    }

    this.initialize();

  }


  // ============================================================
  // INITIALIZE
  // ============================================================

  private initialize(): void {

    this.loading = true;

    this.errorMessage = '';

    this.loadAcademicSessions();

  }


  // ============================================================
  // LOAD ACADEMIC SESSIONS
  // ============================================================

  private loadAcademicSessions(): void {



    this.academicSessionService
      .getAcademicSessions()
      .subscribe({

        next: sessions => {

          console.log('Academic Sessions API response:', sessions);

          this.academicSessions = sessions.filter(session => {

            const organizationMatches =
              Number(session.organizationId) === this.organizationId;

            const active =
              session.active === true ||
              String(session.active).toLowerCase() === 'true' ||
              Number(session.active) === 1;

            return organizationMatches && active;

          });

          console.log(
            'Filtered Academic Sessions:',
            this.academicSessions
          );


          if (
            this.isEditMode &&
            this.classSubjectId
          ) {

            this.loadClassSubject(
              this.classSubjectId
            );
          this.cdr.detectChanges();
          } else {

            this.loading = false;

            this.cdr.detectChanges();

          }

        },

        error: error => {

          console.error(
            'Failed to load academic sessions',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to load academic sessions.';

          this.loading = false;

          this.cdr.detectChanges();

        }

      });

  }


  // ============================================================
  // LOAD EXISTING CLASS SUBJECT
  // ============================================================

//   private loadClassSubject(id: number): void {
//
//     this.classSubjectService
//       .getClassSubjectById(id)
//       .subscribe({
//
//         next: data => {
//
//           this.classSubject = {
//             id: data.id,
//
//             organizationId:
//               Number(data.organizationId),
//
//             academicSessionId:
//               Number(data.academicSessionId),
//
//             classRoomId:
//               Number(data.classRoomId),
//
//             subjectId:
//               Number(data.subjectId),
//
//             active:
//               data.active
//           };
//
//
//           /*
//            * Load dependent dropdowns after the existing
//            * academic session has been loaded.
//            */
//           this.loadClassRooms();
//
//           this.loadSubjects();
//
//         },
//
//         error: error => {
//
//           console.error(
//             'Failed to load class subject',
//             error
//           );
//
//           this.errorMessage =
//             'Failed to load class subject.';
//
//           this.loading = false;
//
//           this.cdr.detectChanges();
//
//         }
//
//       });
//
//   }
  private loadClassSubject(id: number): void {

    this.loading = true;
    this.errorMessage = '';

    console.log(
      'Loading Class Subject:',
      id
    );

    this.classSubjectService
      .getClassSubjectById(id)
      .subscribe({

        next: data => {

          console.log(
            'Class Subject response:',
            data
          );

          this.classSubject = {
            id: Number(data.id),

            organizationId:
              Number(data.organizationId),

            academicSessionId:
              Number(data.academicSessionId),

            classRoomId:
              Number(data.classRoomId),

            subjectId:
              Number(data.subjectId),

            active:
              data.active
          };


          console.log(
            'Class Subject form model:',
            this.classSubject
          );


          /*
           * Load dependent dropdowns after
           * the existing record has been loaded.
           */
          this.loadClassRoomsForEdit();

          this.loadSubjectsForEdit();

        },

        error: error => {

          console.error(
            'Failed to load class subject:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            'Failed to load class subject.';

          this.cdr.detectChanges();

        }

      });

  }

private loadClassRoomsForEdit(): void {

  this.classRoomService
    .getClassRooms()
    .subscribe({

      next: classRooms => {

        const sessionId =
          Number(
            this.classSubject.academicSessionId
          );

        const selectedClassId =
          Number(
            this.classSubject.classRoomId
          );


        this.classRooms =
          classRooms.filter(classRoom => {

            const organizationMatches =
              Number(classRoom.organizationId) ===
              this.organizationId;

            const sessionMatches =
              Number(classRoom.academicSessionId) ===
              sessionId;

            const active =
              classRoom.active === true ||
              Number(classRoom.active) === 1 ||
              String(classRoom.active).toLowerCase() === 'true';

            const selected =
              Number(classRoom.id) ===
              selectedClassId;

            return (
              organizationMatches &&
              sessionMatches &&
              (active || selected)
            );

          });


        console.log(
          'Edit - Classes:',
          this.classRooms
        );


        this.cdr.detectChanges();

      },

      error: error => {

        console.error(
          'Failed to load classes:',
          error
        );

        this.errorMessage =
          error?.error?.message ??
          'Failed to load classes.';

        this.loading = false;

        this.cdr.detectChanges();

      }

    });

}

  private loadSubjectsForEdit(): void {

    this.subjectService
      .getSubjects()
      .subscribe({

        next: subjects => {

          const sessionId =
            Number(
              this.classSubject.academicSessionId
            );

          const selectedSubjectId =
            Number(
              this.classSubject.subjectId
            );


          this.subjects =
            subjects.filter(subject => {

              const organizationMatches =
                Number(subject.organizationId) ===
                this.organizationId;

              const sessionMatches =
                Number(subject.academicSessionId) ===
                sessionId;

              const active =
                subject.active === true ||
                Number(subject.active) === 1 ||
                String(subject.active).toLowerCase() === 'true';

              const selected =
                Number(subject.id) ===
                selectedSubjectId;

              return (
                organizationMatches &&
                sessionMatches &&
                (active || selected)
              );

            });


          console.log(
            'Edit - Subjects:',
            this.subjects
          );


          this.loading = false;

          this.cdr.detectChanges();

        },

        error: error => {

          console.error(
            'Failed to load subjects:',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to load subjects.';

          this.loading = false;

          this.cdr.detectChanges();

        }

      });

  }

  // ============================================================
  // LOAD CLASSES
  // ============================================================

  private loadClassRooms(): void {

    this.classRoomService
      .getClassRooms()
      .subscribe({

        next: classRooms => {

          console.log(
            'Class Rooms API response:',
            classRooms
          );


          const selectedClassRoomId =
            Number(this.classSubject.classRoomId);


          const selectedSessionId =
            Number(this.classSubject.academicSessionId);


          this.classRooms = classRooms.filter(classRoom => {

            const organizationMatches =
              Number(classRoom.organizationId) ===
              this.organizationId;


            const active =
              classRoom.active === true ||
              String(classRoom.active).toLowerCase() === 'true' ||
              Number(classRoom.active) === 1;


            const sessionMatches =
              Number(classRoom.academicSessionId) ===
              selectedSessionId;


            const selectedClass =
              Number(classRoom.id) ===
              selectedClassRoomId;


            return (
              organizationMatches &&
              (active || selectedClass) &&
              sessionMatches
            );

          });


          console.log(
            'Filtered Classes:',
            this.classRooms
          );


          if (
            selectedClassRoomId > 0 &&
            !this.classRooms.some(
              classRoom =>
                Number(classRoom.id) ===
                selectedClassRoomId
            )
          ) {

            this.classSubject.classRoomId = 0;

          }


          this.cdr.detectChanges();

        },

        error: error => {

          console.error(
            'Failed to load classes',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to load classes.';

          this.cdr.detectChanges();

        }

      });

  }


  // ============================================================
  // LOAD SUBJECTS
  // ============================================================

  private loadSubjects(): void {

    this.subjectService
      .getSubjects()
      .subscribe({

        next: subjects => {

          console.log(
            'Subjects API response:',
            subjects
          );


          const selectedSubjectId =
            Number(this.classSubject.subjectId);


          const selectedSessionId =
            Number(this.classSubject.academicSessionId);


          this.subjects = subjects.filter(subject => {

            const organizationMatches =
              Number(subject.organizationId) ===
              this.organizationId;


            const active =
              subject.active === true ||
              String(subject.active).toLowerCase() === 'true' ||
              Number(subject.active) === 1;


            const sessionMatches =
              Number(subject.academicSessionId) ===
              selectedSessionId;


            const selectedSubject =
              Number(subject.id) ===
              selectedSubjectId;


            return (
              organizationMatches &&
              (active || selectedSubject) &&
              sessionMatches
            );

          });


          console.log(
            'Filtered Subjects:',
            this.subjects
          );


          if (
            selectedSubjectId > 0 &&
            !this.subjects.some(
              subject =>
                Number(subject.id) ===
                selectedSubjectId
            )
          ) {

            this.classSubject.subjectId = 0;

          }


          this.cdr.detectChanges();

        },

        error: error => {

          console.error(
            'Failed to load subjects',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to load subjects.';

          this.cdr.detectChanges();

        }

      });

  }


  // ============================================================
  // SESSION CHANGE
  // ============================================================

  onAcademicSessionChange(): void {

    this.errorMessage = '';
    this.successMessage = '';
    this.classSubject.classRoomId = 0;
    this.classSubject.subjectId = 0;
    this.classRooms = [];
    this.subjects = [];
    const sessionId =
      Number(this.classSubject.academicSessionId);
    if (!sessionId || sessionId <= 0) {
      this.cdr.detectChanges();
      return;

    }
    this.loadClassRooms();
    this.loadSubjects();

  }


  // ============================================================
  // LOADING HELPER
  // ============================================================

  private finishLoadingIfRequired(): void {

    /*
     * Both Class and Subject APIs are independent.
     * We use the selected session and data presence to
     * refresh the screen without introducing extra state.
     */

    this.loading = false;

    this.cdr.detectChanges();

  }


  // ============================================================
  // SAVE
  // ============================================================

  save(): void {

    this.errorMessage = '';

    this.successMessage = '';


    // ----------------------------------------------------------
    // Validate Academic Session
    // ----------------------------------------------------------

    if (
      !this.classSubject.academicSessionId ||
      Number(this.classSubject.academicSessionId) <= 0
    ) {

      this.errorMessage =
        'Please select an academic session.';

      return;

    }


    // ----------------------------------------------------------
    // Validate Class
    // ----------------------------------------------------------

    if (
      !this.classSubject.classRoomId ||
      Number(this.classSubject.classRoomId) <= 0
    ) {

      this.errorMessage =
        'Please select a class.';

      return;

    }


    // ----------------------------------------------------------
    // Validate Subject
    // ----------------------------------------------------------

    if (
      !this.classSubject.subjectId ||
      Number(this.classSubject.subjectId) <= 0
    ) {

      this.errorMessage =
        'Please select a subject.';

      return;

    }


    this.saving = true;


    // ==========================================================
    // CREATE
    // ==========================================================

    if (!this.isEditMode) {

      const request: ClassSubjectRequest = {

        organizationId:
          this.organizationId!,

        academicSessionId:
          Number(this.classSubject.academicSessionId),

        classRoomId:
          Number(this.classSubject.classRoomId),

        subjectId:
          Number(this.classSubject.subjectId),

        active: true

      };


      this.classSubjectService
        .createClassSubject(request)
        .subscribe({

          next: () => {

            this.saving = false;

            this.successMessage =
              'Class subject created successfully.';

            this.cdr.detectChanges();


            setTimeout(() => {

              this.router.navigate([
                '/academics/class-subjects'
              ]);

            }, 700);

          },

          error: error => {

            console.error(
              'Failed to create class subject',
              error
            );

            this.handleSaveError(
              error,
              'Failed to create class subject.'
            );

          }

        });

      return;

    }


    // ==========================================================
    // UPDATE
    // ==========================================================

    if (!this.classSubjectId) {

      this.saving = false;

      this.errorMessage =
        'Invalid class subject ID.';

      return;

    }


    const request: ClassSubjectUpdateRequest = {

      organizationId:
        this.organizationId!,

      academicSessionId:
        Number(this.classSubject.academicSessionId),

      classRoomId:
        Number(this.classSubject.classRoomId),

      subjectId:
        Number(this.classSubject.subjectId),

      active:
        this.classSubject.active

    };


    this.classSubjectService
      .updateClassSubject(
        this.classSubjectId,
        request
      )
      .subscribe({

        next: () => {

          this.saving = false;

          this.successMessage =
            'Class subject updated successfully.';

          this.cdr.detectChanges();


          setTimeout(() => {

            this.router.navigate([
              '/academics/class-subjects'
            ]);

          }, 700);

        },

        error: error => {

          console.error(
            'Failed to update class subject',
            error
          );

          this.handleSaveError(
            error,
            'Failed to update class subject.'
          );

        }

      });

  }


  // ============================================================
  // ERROR HANDLING
  // ============================================================

  private handleSaveError(
    error: any,
    defaultMessage: string
  ): void {

    this.saving = false;


    if (
      error?.error?.message
    ) {

      this.errorMessage =
        error.error.message;

    } else if (
      typeof error?.error === 'string'
    ) {

      this.errorMessage =
        error.error;

    } else {

      this.errorMessage =
        defaultMessage;

    }


    this.cdr.detectChanges();

  }


  // ============================================================
  // CANCEL
  // ============================================================

  cancel(): void {

    this.router.navigate([
      '/academics/class-subjects'
    ]);

  }

}
