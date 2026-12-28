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
  ClassRoom,
  ClassRoomRequest,
  ClassRoomUpdateRequest
} from '../../models/class-room.model';

import {
  ClassRoomService
} from '../../services/class-room.service';

import {
  AcademicSession
} from '../../../../institution/academic-session/academic-session.model';

import {
  AcademicSessionService
} from '../../../../institution/academic-session/academic-session.service';

import { AuthService } from '../../../../../core/auth/auth';


@Component({
  selector: 'app-class-room-form',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],

  templateUrl:
    './class-room-form.html',

  styleUrl:
    './class-room-form.scss'
})
export class ClassRoomFormComponent
  implements OnInit {
  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly classRoomService =
    inject(ClassRoomService);

  private readonly academicSessionService =
    inject(AcademicSessionService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly authService = inject(AuthService);

  // =========================================================
  // CONSTANTS
  // =========================================================

  private get organizationId(): number {
    const id = this.authService.getUser()?.organizationId;
    const organizationId = Number(id);

    return Number.isInteger(organizationId) && organizationId > 0
      ? organizationId
      : 0;
  }


  // =========================================================
  // MODE
  // =========================================================

  isEditMode = false;

  classRoomId: number | null = null;


  // =========================================================
  // DATA
  // =========================================================

  academicSessions:
    AcademicSession[] = [];


  // =========================================================
  // FORM
  // =========================================================

  classRoom: ClassRoom = {

    id: 0,

    organizationId:
      this.organizationId,

    academicSessionId: null,

    name: '',

    code: '',

    capacity: null,

    description: '',

    displayOrder: null,

    active: true

  };


  // =========================================================
  // STATE
  // =========================================================

  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    this.cdr.detectChanges();

    const id =
      this.route.snapshot.paramMap.get('id');

    this.loadAcademicSessions();

    if (id) {

      const parsedId =
        Number(id);

      if (
        !Number.isFinite(parsedId) ||
        parsedId <= 0
      ) {

        this.errorMessage =
          'Invalid class ID.';

        return;
      }

      this.classRoomId =
        parsedId;

      this.isEditMode =
        true;

      this.loadClassRoom();
    }
  }


  // =========================================================
  // LOAD ACADEMIC SESSIONS
  // =========================================================

  private loadAcademicSessions(): void {

    this.academicSessionService
      .getAcademicSessions()
      .subscribe({
        next: (response) => {

          console.log('ACADEMIC SESSION API RESPONSE:', response);
          console.log(
            'Is Array:',
            Array.isArray(response)
          );

          this.academicSessions = response ?? [];

          console.log(
            'ACADEMIC SESSIONS FOR DROPDOWN:',
            this.academicSessions
          );

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'ACADEMIC SESSION API ERROR:',
            error
          );

          this.academicSessions = [];

          this.cdr.detectChanges();
        }
      });
  }


  // =========================================================
  // LOAD CLASS
  // =========================================================

  loadClassRoom(): void {

    if (!this.classRoomId) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.classRoomService
      .getClassRoomById(this.classRoomId)
      .subscribe({

        next: (response) => {

          console.log(
            'ClassRoom loaded:',
            response
          );

          this.classRoom = {
            ...response,

            academicSessionId:
              response.academicSessionId ?? null,

            capacity:
              response.capacity ?? null,

            displayOrder:
              response.displayOrder ?? null,

            description:
              response.description ?? '',

            active:
              response.active ?? true
          };

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load class:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to load class.';

          this.cdr.detectChanges();
        }

      });
  }


  // =========================================================
  // SAVE
  // =========================================================

  save(): void {

    if (this.saving) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.organizationId) {
      this.errorMessage = 'Organization information is missing. Please log in again.';
      return;
    }

    if (!this.validateForm()) {
      return;
    }


    this.saving = true;


    if (
      this.isEditMode &&
      this.classRoomId
    ) {

      this.updateClassRoom();

    } else {

      this.createClassRoom();

    }

  }


  // =========================================================
  // CREATE
  // =========================================================

  private createClassRoom(): void {

    const request:
      ClassRoomRequest = {

      organizationId:
        this.organizationId,

      academicSessionId:
        this.toNumberOrNull(
          this.classRoom.academicSessionId
        ),

      name:
        this.classRoom.name.trim(),

      code:
        this.classRoom.code.trim(),

      capacity:
        this.toNumberOrNull(
          this.classRoom.capacity
        ),

      description:
        this.classRoom.description?.trim() || '',

      displayOrder:
        this.toNumberOrNull(
          this.classRoom.displayOrder
        ),

      active:
        true

    };


    this.classRoomService
      .createClassRoom(request)
      .subscribe({

        next: () => {

          this.saving = false;

          this.router.navigate([
            '/academics/classes'
          ]);

        },

        error: (error) => {

          console.error(
            'Failed to create class:',
            error
          );

          this.saving = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to create class.';

        }

      });

  }


  // =========================================================
  // UPDATE
  // =========================================================

  private updateClassRoom(): void {

    if (!this.classRoomId) {
      return;
    }

    const request:
      ClassRoomUpdateRequest = {

      organizationId:
        this.organizationId,

      academicSessionId:
        this.toNumberOrNull(
          this.classRoom.academicSessionId
        ),

      name:
        this.classRoom.name.trim(),

      code:
        this.classRoom.code.trim(),

      capacity:
        this.toNumberOrNull(
          this.classRoom.capacity
        ),

      description:
        this.classRoom.description?.trim() || '',

      displayOrder:
        this.toNumberOrNull(
          this.classRoom.displayOrder
        ),

      active:
        this.classRoom.active

    };


    this.classRoomService
      .updateClassRoom(
        this.classRoomId,
        request
      )
      .subscribe({

        next: () => {

          this.saving = false;

          this.router.navigate([
            '/academics/classes'
          ]);

        },

        error: (error) => {

          console.error(
            'Failed to update class:',
            error
          );

          this.saving = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to update class.';

        }

      });

  }


  // =========================================================
  // VALIDATION
  // =========================================================

  validateForm(): boolean {

    if (
      !this.classRoom.academicSessionId
    ) {

      this.errorMessage =
        'Please select an academic session.';

      return false;
    }


    if (
      !this.classRoom.name ||
      !this.classRoom.name.trim()
    ) {

      this.errorMessage =
        'Class name is required.';

      return false;
    }


    if (
      !this.classRoom.code ||
      !this.classRoom.code.trim()
    ) {

      this.errorMessage =
        'Class code is required.';

      return false;
    }


    if (
      this.classRoom.capacity !== null &&
      this.classRoom.capacity !== undefined &&
      Number(this.classRoom.capacity) < 0
    ) {

      this.errorMessage =
        'Capacity cannot be negative.';

      return false;
    }


    if (
      this.classRoom.displayOrder !== null &&
      this.classRoom.displayOrder !== undefined &&
      Number(this.classRoom.displayOrder) < 0
    ) {

      this.errorMessage =
        'Display order cannot be negative.';

      return false;
    }


    return true;
  }


  // =========================================================
  // NUMBER HELPER
  // =========================================================

  private toNumberOrNull(
    value: number | null | undefined
  ): number | null {

    if (
      value === null ||
      value === undefined
    ) {
      return null;
    }

    const numberValue =
      Number(value);

    return Number.isFinite(numberValue)
      ? numberValue
      : null;
  }


  // =========================================================
  // CANCEL
  // =========================================================

  cancel(): void {

    this.router.navigate([
      '/academics/classes'
    ]);

  }


  // =========================================================
  // TITLE
  // =========================================================

  get pageTitle(): string {

    return this.isEditMode
      ? 'Edit Class'
      : 'Create Class';

  }

}
