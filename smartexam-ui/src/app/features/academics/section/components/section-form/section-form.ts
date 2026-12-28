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
import { AuthService } from '../../../../../core/auth/auth';

import {
  Section,
  SectionRequest,
  SectionUpdateRequest
} from '../../models/section.model';

import {
  SectionService
} from '../../services/section.service';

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


@Component({
  selector: 'app-section-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './section-form.html',
  styleUrl: './section-form.scss'
})
export class SectionFormComponent implements OnInit {

  private readonly authService =
    inject(AuthService);

  private readonly sectionService =
    inject(SectionService);

  private readonly academicSessionService =
    inject(AcademicSessionService);

  private readonly classRoomService =
    inject(ClassRoomService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // ============================================================
  // CONSTANTS
  // ============================================================

  organizationId: number | null = null;


  // ============================================================
  // STATE
  // ============================================================

  isEditMode = false;

  sectionId: number | null = null;

  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';


  // ============================================================
  // DROPDOWN DATA
  // ============================================================

  academicSessions: AcademicSession[] = [];

  classRooms: ClassRoom[] = [];


  // ============================================================
  // FORM MODEL
  // ============================================================

  section: Section = {

    id: 0,

    // Temporary value required by the Section model.
    // Replaced with the authenticated organization ID in ngOnInit.
    organizationId: 0,

    academicSessionId: 0,

    classRoomId: 0,

    name: '',

    code: '',

    capacity: null,

    description: '',

    displayOrder: null,

    active: true

  };


  // ============================================================
  // PAGE TITLE
  // ============================================================

  get pageTitle(): string {

    return this.isEditMode
      ? 'Edit Section'
      : 'Create Section';

  }


  // ============================================================
  // INIT
  // ============================================================

  ngOnInit(): void {

    const id =
      this.route.snapshot.paramMap.get('id');


    if (id) {

      this.isEditMode = true;

      this.sectionId = Number(id);

    }


    const organizationId = Number(
      this.authService.getUser()?.organizationId
    );

    if (!Number.isInteger(organizationId) || organizationId <= 0) {
      this.errorMessage =
        'Your organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = organizationId;
    this.section.organizationId = organizationId;

    this.loadAcademicSessions();

  }


  // ============================================================
  // LOAD ACADEMIC SESSIONS
  // ============================================================

  private loadAcademicSessions(): void {

    this.loading = true;

    this.errorMessage = '';


    this.academicSessionService
      .getAcademicSessions()
      .subscribe({

        next: sessions => {

          console.log(
            'Academic Sessions:',
            sessions
          );


          this.academicSessions =
            (sessions ?? []).filter(session => {

              const organizationMatches =
                Number(session.organizationId) === this.organizationId;


              const active =
                session.active === true ||
                Number(session.active) === 1 ||
                String(session.active)
                  .toLowerCase() === 'true';


              return (
                organizationMatches &&
                active
              );

            });


          if (
            this.isEditMode &&
            this.sectionId
          ) {

            this.loadSection(
              this.sectionId
            );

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
  // LOAD SECTION FOR EDIT
  // ============================================================

  private loadSection(
    id: number
  ): void {

    this.sectionService
      .getSectionById(id)
      .subscribe({

        next: data => {

          console.log(
            'Section:',
            data
          );


          if (Number(data.organizationId) !== this.organizationId) {
            this.errorMessage =
              'You are not allowed to access this section.';
            this.loading = false;
            this.cdr.detectChanges();
            return;
          }

          this.section = {

            id:
              Number(data.id),

            organizationId:
              this.organizationId as number,

            academicSessionId:
              Number(data.academicSessionId),

            classRoomId:
              Number(data.classRoomId),

            name:
              data.name ?? '',

            code:
              data.code ?? '',

            capacity:
              data.capacity ?? null,

            description:
              data.description ?? '',

            displayOrder:
              data.displayOrder ?? null,

            active:
              data.active

          };


          this.loadClassRooms();

        },

        error: error => {

          console.error(
            'Failed to load section',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to load section.';

          this.loading = false;

          this.cdr.detectChanges();

        }

      });

  }


  // ============================================================
  // LOAD CLASSES
  // ============================================================

  private loadClassRooms(): void {

    const sessionId =
      Number(
        this.section.academicSessionId
      );


    if (
      !sessionId ||
      sessionId <= 0
    ) {

      this.classRooms = [];

      this.loading = false;

      this.cdr.detectChanges();

      return;

    }


    this.classRoomService
      .getClassRooms()
      .subscribe({

        next: classRooms => {

          const selectedClassId =
            Number(
              this.section.classRoomId
            );


          this.classRooms =
            (classRooms ?? []).filter(classRoom => {

              const organizationMatches =
                Number(classRoom.organizationId) === this.organizationId;


              const sessionMatches =
                Number(classRoom.academicSessionId) ===
                sessionId;


              const active =
                classRoom.active === true ||
                Number(classRoom.active) === 1 ||
                String(classRoom.active)
                  .toLowerCase() === 'true';


              const selected =
                Number(classRoom.id) ===
                selectedClassId;


              return (
                organizationMatches &&
                sessionMatches &&
                (active || selected)
              );

            });


          if (
            selectedClassId > 0 &&
            !this.classRooms.some(
              classRoom =>
                Number(classRoom.id) ===
                selectedClassId
            )
          ) {

            this.section.classRoomId = 0;

          }


          this.loading = false;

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

          this.loading = false;

          this.cdr.detectChanges();

        }

      });

  }


  // ============================================================
  // ACADEMIC SESSION CHANGE
  // ============================================================

  onAcademicSessionChange(): void {

    this.errorMessage = '';

    this.successMessage = '';


    /*
     * Reset class whenever Academic Session changes.
     */
    this.section.classRoomId = 0;

    this.classRooms = [];


    const sessionId =
      Number(
        this.section.academicSessionId
      );


    if (
      !sessionId ||
      sessionId <= 0
    ) {

      this.cdr.detectChanges();

      return;

    }


    this.loadClassRooms();

  }


  // ============================================================
  // SAVE
  // ============================================================

  save(): void {
    if (this.organizationId === null) {
      this.errorMessage =
        'Your organization information is missing. Please log in again.';
      return;
    }

    this.errorMessage = '';

    this.successMessage = '';


    // ----------------------------------------------------------
    // Academic Session
    // ----------------------------------------------------------

    if (
      !this.section.academicSessionId ||
      Number(this.section.academicSessionId) <= 0
    ) {

      this.errorMessage =
        'Please select an academic session.';

      return;

    }


    // ----------------------------------------------------------
    // Class
    // ----------------------------------------------------------

    if (
      !this.section.classRoomId ||
      Number(this.section.classRoomId) <= 0
    ) {

      this.errorMessage =
        'Please select a class.';

      return;

    }


    // ----------------------------------------------------------
    // Section Name
    // ----------------------------------------------------------

    if (
      !this.section.name ||
      !this.section.name.trim()
    ) {

      this.errorMessage =
        'Please enter section name.';

      return;

    }


    // ----------------------------------------------------------
    // Section Code
    // ----------------------------------------------------------

    if (
      !this.section.code ||
      !this.section.code.trim()
    ) {

      this.errorMessage =
        'Please enter section code.';

      return;

    }


    // ----------------------------------------------------------
    // Capacity
    // ----------------------------------------------------------

    if (
      this.section.capacity !== null &&
      this.section.capacity !== undefined &&
      Number(this.section.capacity) < 1
    ) {

      this.errorMessage =
        'Capacity must be greater than zero.';

      return;

    }


    this.saving = true;


    // ==========================================================
    // CREATE
    // ==========================================================

    if (!this.isEditMode) {

      const request: SectionRequest = {

        organizationId:
          this.organizationId as number,

        academicSessionId:
          Number(
            this.section.academicSessionId
          ),

        classRoomId:
          Number(
            this.section.classRoomId
          ),

        name:
          this.section.name.trim(),

        code:
          this.section.code.trim(),

        capacity:
          this.section.capacity
            ? Number(this.section.capacity)
            : null,

        description:
          this.section.description?.trim() || null,

        displayOrder:
          this.section.displayOrder
            ? Number(this.section.displayOrder)
            : null,

        active: true

      };


      this.sectionService
        .createSection(request)
        .subscribe({

          next: () => {

            this.saving = false;

            this.successMessage =
              'Section created successfully.';

            this.cdr.detectChanges();


            setTimeout(() => {

              this.router.navigate([
                '/academics/sections'
              ]);

            }, 700);

          },

          error: error => {

            console.error(
              'Failed to create section',
              error
            );

            this.handleSaveError(
              error,
              'Failed to create section.'
            );

          }

        });

      return;

    }


    // ==========================================================
    // UPDATE
    // ==========================================================

    if (!this.sectionId) {

      this.saving = false;

      this.errorMessage =
        'Invalid section ID.';

      return;

    }


    const request: SectionUpdateRequest = {

      organizationId:
        this.organizationId as number,

      academicSessionId:
        Number(
          this.section.academicSessionId
        ),

      classRoomId:
        Number(
          this.section.classRoomId
        ),

      name:
        this.section.name.trim(),

      code:
        this.section.code.trim(),

      capacity:
        this.section.capacity
          ? Number(this.section.capacity)
          : null,

      description:
        this.section.description?.trim() || null,

      displayOrder:
        this.section.displayOrder
          ? Number(this.section.displayOrder)
          : null,

      active:
        this.section.active

    };


    this.sectionService
      .updateSection(
        this.sectionId,
        request
      )
      .subscribe({

        next: () => {

          this.saving = false;

          this.successMessage =
            'Section updated successfully.';

          this.cdr.detectChanges();


          setTimeout(() => {

            this.router.navigate([
              '/academics/sections'
            ]);

          }, 700);

        },

        error: error => {

          console.error(
            'Failed to update section',
            error
          );

          this.handleSaveError(
            error,
            'Failed to update section.'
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


    this.errorMessage =
      error?.error?.message ??
      (
        typeof error?.error === 'string'
          ? error.error
          : defaultMessage
      );


    this.cdr.detectChanges();

  }


  // ============================================================
  // CANCEL
  // ============================================================

  cancel(): void {

    this.router.navigate([
      '/academics/sections'
    ]);

  }

}
