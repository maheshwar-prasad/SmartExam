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
  FormsModule
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  MatIconModule
} from '@angular/material/icon';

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
  Curriculum,
  CurriculumRequest
} from '../../models/curriculum.model';

import {
  CurriculumService
} from '../../services/curriculum.service';


@Component({
  selector: 'app-curriculum-form',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],

  templateUrl:
    './curriculum-form.html',

  styleUrl:
    './curriculum-form.scss'
})
export class CurriculumFormComponent
  implements OnInit {


  // =========================================================
  // SERVICES
  // =========================================================

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly curriculumService =
    inject(CurriculumService);

  private readonly academicSessionService =
    inject(AcademicSessionService);

  private readonly classRoomService =
    inject(ClassRoomService);

  private readonly cdr = inject(ChangeDetectorRef);


  // =========================================================
  // CONSTANTS
  // =========================================================



  // =========================================================
  // STATE
  // =========================================================

  curriculumId:
    number | null = null;

  editing = false;

  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';


  // =========================================================
  // MASTER DATA
  // =========================================================

  academicSessions:
    AcademicSession[] = [];

  classRooms:
    ClassRoom[] = [];


  // =========================================================
  // FORM
  // =========================================================

  form: CurriculumRequest = {

    // Backend derives organization from the authenticated user.
    // This value is retained only because the request model requires it.
    organizationId: 0,

    academicSessionId: 0,

    classRoomId: 0,

    name: '',

    code: '',

    description: '',

    active: true

  };


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    this.loadMasterData();

    const id =
      this.route.snapshot.paramMap.get('id');

    if (id) {

      const parsedId =
        Number(id);

      if (
        Number.isFinite(parsedId) &&
        parsedId > 0
      ) {

        this.curriculumId =
          parsedId;

        this.editing = true;

        this.loadCurriculum();

      }

    }

  }


  // =========================================================
  // LOAD MASTER DATA
  // =========================================================

  private loadMasterData(): void {

    this.loadAcademicSessions();

    this.loadClassRooms();

  }


  // =========================================================
  // LOAD ACADEMIC SESSIONS
  // =========================================================

  private loadAcademicSessions(): void {

    this.academicSessionService
      .getAcademicSessions()
      .subscribe({

        next: (response) => {

          this.academicSessions =
            (response ?? [])
              .filter(session => session.active === true)
              .sort((a, b) =>
                a.name.localeCompare(b.name)
              );
             this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load academic sessions',
            error
          );

          this.academicSessions = [];

        }

      });

  }


  // =========================================================
  // LOAD CLASS ROOMS
  // =========================================================

  private loadClassRooms(): void {

    this.classRoomService
      .getClassRooms()
      .subscribe({

        next: (response) => {

          this.classRooms =
            (response ?? [])
              .filter(classRoom => classRoom.active === true)
              .sort((a, b) =>
                a.name.localeCompare(b.name)
              );
             this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load class rooms',
            error
          );

          this.classRooms = [];

        }

      });

  }


  // =========================================================
  // LOAD CURRICULUM
  // =========================================================

  private loadCurriculum(): void {

    if (!this.curriculumId) {
      return;
    }

    this.loading = true;

    this.curriculumService
      .getById(this.curriculumId)
      .subscribe({

        next: (response) => {

          this.form = {

            organizationId:
              response.organizationId,

            academicSessionId:
              response.academicSessionId,

            classRoomId:
              response.classRoomId,

            name:
              response.name,

            code:
              response.code,

            description:
              response.description || '',

            active:
              response.active

          };

          this.loading = false;
           this.cdr.detectChanges();

        },

        error: (error) => {

          console.error(
            'Failed to load curriculum',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to load curriculum.';

          this.loading = false;
           this.cdr.detectChanges();

        }

      });

  }


  // =========================================================
  // SAVE
  // =========================================================

  save(): void {

    this.errorMessage = '';

    this.successMessage = '';


    if (
      !this.form.academicSessionId
    ) {

      this.errorMessage =
        'Please select an academic session.';

      return;

    }


    if (
      !this.form.classRoomId
    ) {

      this.errorMessage =
        'Please select a class.';

      return;

    }


    if (
      !this.form.name.trim()
    ) {

      this.errorMessage =
        'Curriculum name is required.';

      return;

    }


    if (
      !this.form.code.trim()
    ) {

      this.errorMessage =
        'Curriculum code is required.';

      return;

    }


    this.saving = true;


    if (
      this.editing &&
      this.curriculumId
    ) {

      this.curriculumService
        .update(
          this.curriculumId,
          this.form
        )
        .subscribe({

          next: () => {

            this.saving = false;

            this.successMessage =
              'Curriculum updated successfully.';

            this.goBackAfterSave();

          },

          error: (error) => {

            console.error(
              'Failed to update curriculum',
              error
            );

            this.errorMessage =
              error?.error?.message ||
              'Unable to update curriculum.';

            this.saving = false;

          }

        });

      return;

    }


    this.curriculumService
      .create(this.form)
      .subscribe({

        next: () => {

          this.saving = false;

          this.successMessage =
            'Curriculum created successfully.';

          this.goBackAfterSave();

        },

        error: (error) => {

          console.error(
            'Failed to create curriculum',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to create curriculum.';

          this.saving = false;

        }

      });

  }


  // =========================================================
  // NAVIGATION AFTER SAVE
  // =========================================================

  private goBackAfterSave(): void {

    setTimeout(() => {

      this.router.navigate([
        '/academics/curriculums'
      ]);

    }, 500);

  }


  // =========================================================
  // CANCEL
  // =========================================================

  cancel(): void {

    this.router.navigate([
      '/academics/curriculums'
    ]);

  }

}
