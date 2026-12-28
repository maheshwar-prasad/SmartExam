import {
  Component,
  OnInit,
  inject, ChangeDetectorRef
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  FormsModule
} from '@angular/forms';

import {
  Router
} from '@angular/router';

import {
  MatIconModule
} from '@angular/material/icon';

import {
  Curriculum
} from '../../models/curriculum.model';

import {
  CurriculumService
} from '../../services/curriculum.service';
import {
  AcademicSession
} from '../../../../institution/academic-session/academic-session.model';

import {
  AcademicSessionService
} from '../../../../institution/academic-session/academic-session.service';

import {
  ClassRoom
} from '../../../../academics/class-room/models/class-room.model';

import {
  ClassRoomService
} from '../../../../academics/class-room/services/class-room.service';

@Component({
  selector: 'app-curriculum-list',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],

  templateUrl:
    './curriculum-list.html',

  styleUrl:
    './curriculum-list.scss'
})
export class CurriculumListComponent
  implements OnInit {

  // =========================================================
  // SERVICES
  // =========================================================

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
  // DATA
  // =========================================================

  curriculums: Curriculum[] = [];

  filteredCurriculums: Curriculum[] = [];

  academicSessions:
    AcademicSession[] = [];

  classRooms:
    ClassRoom[] = [];


  // =========================================================
  // FILTERS
  // =========================================================

  searchText = '';

  selectedSessionId:
    number | null = null;

  selectedClassRoomId:
    number | null = null;


  // =========================================================
  // UI STATE
  // =========================================================

  loading = false;

  errorMessage = '';

  successMessage = '';


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    this.loadMasterData();

    this.loadCurriculums();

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

        },

        error: () => {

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

        },

        error: () => {

          this.classRooms = [];

        }

      });

  }


  // =========================================================
  // LOAD CURRICULUMS
  // =========================================================

  loadCurriculums(): void {

    this.loading = true;

    this.errorMessage = '';

    this.curriculumService
      .getAll()
      .subscribe({

        next: (response) => {

          this.curriculums =
            response ?? [];

          this.applyFilters();

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load curriculums',
            error
          );

          this.curriculums = [];

          this.filteredCurriculums = [];

          this.errorMessage =
            'Unable to load curriculums.';

          this.loading = false;
          this.cdr.detectChanges();

        }

      });

  }


  // =========================================================
  // FILTER
  // =========================================================

  applyFilters(): void {

    const search =
      this.searchText
        .trim()
        .toLowerCase();

    this.filteredCurriculums =
      this.curriculums.filter(curriculum => {

        const matchesSearch =
          !search ||
          curriculum.name
            ?.toLowerCase()
            .includes(search) ||
          curriculum.code
            ?.toLowerCase()
            .includes(search) ||
          curriculum.description
            ?.toLowerCase()
            .includes(search);

        const matchesSession =
          !this.selectedSessionId ||
          Number(curriculum.academicSessionId) ===
          Number(this.selectedSessionId);

        const matchesClass =
          !this.selectedClassRoomId ||
          Number(curriculum.classRoomId) ===
          Number(this.selectedClassRoomId);

        return (
          matchesSearch &&
          matchesSession &&
          matchesClass
        );

      });

  }


  // =========================================================
  // RESET FILTER
  // =========================================================

  resetFilters(): void {

    this.searchText = '';

    this.selectedSessionId = null;

    this.selectedClassRoomId = null;

    this.applyFilters();

  }


  // =========================================================
  // CREATE
  // =========================================================

  addCurriculum(): void {

    this.router.navigate([
      '/academics/curriculums/create'
    ]);

  }


  // =========================================================
  // VIEW
  // =========================================================

  viewCurriculum(
    curriculum: Curriculum
  ): void {

    this.router.navigate([
      '/academics/curriculums/view',
      curriculum.id
    ]);

  }


  // =========================================================
  // EDIT
  // =========================================================

  editCurriculum(
    curriculum: Curriculum
  ): void {

    this.router.navigate([
      '/academics/curriculums/edit',
      curriculum.id
    ]);

  }


  // =========================================================
  // ACTIVATE / DEACTIVATE
  // =========================================================

  toggleStatus(
    curriculum: Curriculum
  ): void {

    this.errorMessage = '';

    this.successMessage = '';

    const request$ =
      curriculum.active
        ? this.curriculumService
            .deactivate(curriculum.id)
        : this.curriculumService
            .activate(curriculum.id);

    request$.subscribe({

      next: () => {

        curriculum.active =
          !curriculum.active;

        this.successMessage =
          curriculum.active
            ? 'Curriculum activated successfully.'
            : 'Curriculum deactivated successfully.';

        this.applyFilters();

      },

      error: (error) => {

        console.error(
          'Failed to update curriculum status',
          error
        );

        this.errorMessage =
          'Unable to update curriculum status.';

      }

    });

  }


  // =========================================================
  // DELETE
  // =========================================================

  deleteCurriculum(
    curriculum: Curriculum
  ): void {

    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${curriculum.name}"?`
      );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';

    this.successMessage = '';

    this.curriculumService
      .delete(curriculum.id)
      .subscribe({

        next: () => {

          this.successMessage =
            'Curriculum deleted successfully.';

          this.loadCurriculums();

        },

        error: (error) => {

          console.error(
            'Failed to delete curriculum',
            error
          );

          this.errorMessage =
            'Unable to delete curriculum.';

        }

      });

  }


  // =========================================================
  // CLEAR MESSAGES
  // =========================================================

  clearMessages(): void {

    this.errorMessage = '';

    this.successMessage = '';

  }

}
