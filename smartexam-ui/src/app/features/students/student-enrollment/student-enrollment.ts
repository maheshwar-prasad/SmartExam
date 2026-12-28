import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { StudentEnrollmentRecord } from './student-enrollment.model';
import { StudentEnrollmentService } from './student-enrollment.service';

import { AcademicSessionService } from '../academic-session.service';
import { AcademicSession } from '../academic-session.model';

import { ClassRoomService } from '../class-room.service';
import { ClassRoom } from '../class-room.model';

import { SectionService } from '../section.service';
import { Section } from '../section.model';

import { EnrollmentStatus } from './student-enrollment.model';


@Component({
  selector: 'app-student-enrollment',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatIconModule,
    MatButtonModule
  ],

  templateUrl: './student-enrollment.html',
  styleUrl: './student-enrollment.css'
})
export class StudentEnrollment implements OnInit {

  protected readonly Math = Math;

  private readonly enrollmentService =
    inject(StudentEnrollmentService);

  private readonly academicSessionService =
    inject(AcademicSessionService);

  private readonly classRoomService =
    inject(ClassRoomService);

  private readonly sectionService =
    inject(SectionService);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);


  /* =========================================================
     DATA
     ========================================================= */

  enrollments: StudentEnrollmentRecord[] = [];

  /**
   * Keeps the records loaded from the API.
   * Filtering is applied on this collection.
   */
  allEnrollments: StudentEnrollmentRecord[] = [];

  academicSessions: AcademicSession[] = [];

  classRooms: ClassRoom[] = [];

  sections: Section[] = [];


  /* =========================================================
     STATE
     ========================================================= */

  loading = false;

  errorMessage = '';

  successMessage = '';

  showFilters = true;


  /* =========================================================
     PAGINATION
     ========================================================= */

  currentPage = 0;

  pageSize = 10;

  totalElements = 0;

  totalPages = 0;


  /* =========================================================
     SEARCH / FILTER
     ========================================================= */

  searchText = '';

  selectedSessionId: number | null = null;

  selectedClassId: number | null = null;

  selectedSectionId: number | null = null;


  /* =========================================================
     LIFECYCLE
     ========================================================= */

  ngOnInit(): void {

    this.loadMasterData();

    this.loadEnrollments();
  }


  /* =========================================================
     LOAD MASTER DATA
     ========================================================= */

  loadMasterData(): void {

    this.loadAcademicSessions();

    this.loadClassRooms();

    this.loadSections();
  }


  private loadAcademicSessions(): void {

    this.academicSessionService
      .getAcademicSessions()
      .subscribe({

        next: (response: AcademicSession[]) => {

          this.academicSessions = response ?? [];

          console.log(
            'Academic Sessions:',
            this.academicSessions
          );

          this.cdr.detectChanges();
        },

        error: (error: unknown) => {

          console.error(
            'Failed to load academic sessions',
            error
          );
        }
      });
  }


  private loadClassRooms(): void {

    this.classRoomService
      .getClassRooms()
      .subscribe({

        next: (response: ClassRoom[]) => {

          this.classRooms = response ?? [];

          console.log(
            'Class Rooms:',
            this.classRooms
          );

          this.cdr.detectChanges();
        },

        error: (error: unknown) => {

          console.error(
            'Failed to load class rooms',
            error
          );
        }
      });
  }


  private loadSections(): void {

    this.sectionService
      .getSections()
      .subscribe({

        next: (response: Section[]) => {

          this.sections = response ?? [];

          console.log(
            'Sections:',
            this.sections
          );

          this.cdr.detectChanges();
        },

        error: (error: unknown) => {

          console.error(
            'Failed to load sections',
            error
          );
        }
      });
  }


  /* =========================================================
     LOAD ENROLLMENTS
     ========================================================= */

  loadEnrollments(): void {

    this.loading = true;

    this.errorMessage = '';

    this.successMessage = '';

    this.enrollmentService
      .getEnrollments(
        this.currentPage,
        this.pageSize
      )
      .subscribe({

        next: (response) => {

          console.log(
            'Enrollment API Response:',
            response
          );

          this.allEnrollments =
            response.content ?? [];

          this.totalElements =
            response.totalElements ?? 0;

          this.totalPages =
            response.totalPages ?? 0;

          /*
           * Apply currently selected filters
           * after loading API data.
           */
          this.applyFilters();

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error: unknown) => {

          console.error(
            'Failed to load student enrollments',
            error
          );

          this.loading = false;

          this.errorMessage =
            'Unable to load student enrollments. Please try again.';

          this.enrollments = [];

          this.cdr.detectChanges();
        }
      });
  }


  /* =========================================================
     FILTER
     ========================================================= */

  applyFilters(): void {

    const search =
      this.searchText
        .trim()
        .toLowerCase();


    this.enrollments =
      this.allEnrollments.filter(
        (enrollment: StudentEnrollmentRecord) => {

          /*
           * SEARCH
           */
          const matchesSearch =
            !search ||
            (enrollment.studentName ?? '')
              .toLowerCase()
              .includes(search) ||
            (enrollment.studentCode ?? '')
              .toLowerCase()
              .includes(search) ||
            (enrollment.admissionNo ?? '')
              .toLowerCase()
              .includes(search);


          /*
           * ACADEMIC SESSION
           */
          const matchesSession =
            this.selectedSessionId === null ||
            enrollment.academicSessionId ===
              this.selectedSessionId;


          /*
           * CLASS
           */
          const matchesClass =
            this.selectedClassId === null ||
            enrollment.classRoomId ===
              this.selectedClassId;


          /*
           * SECTION
           */
          const matchesSection =
            this.selectedSectionId === null ||
            enrollment.sectionId ===
              this.selectedSectionId;


          return (
            matchesSearch &&
            matchesSession &&
            matchesClass &&
            matchesSection
          );
        }
      );


    /*
     * For client-side filtering of the currently
     * loaded page.
     */
    this.totalElements =
      this.enrollments.length;

    this.totalPages =
      this.totalElements === 0
        ? 0
        : Math.ceil(
            this.totalElements / this.pageSize
          );
  }


  /* =========================================================
     SEARCH BUTTON
     ========================================================= */

  applySearch(): void {

    this.currentPage = 0;

    /*
     * Search/filter the records currently loaded.
     */
    this.applyFilters();
  }


  /* =========================================================
     CLEAR FILTERS
     ========================================================= */

  clearFilters(): void {

    this.searchText = '';

    this.selectedSessionId = null;

    this.selectedClassId = null;

    this.selectedSectionId = null;

    this.currentPage = 0;

    /*
     * Reload original API data.
     */
    this.loadEnrollments();
  }


  /* =========================================================
     CLASS CHANGE
     ========================================================= */

  onClassChange(): void {

    /*
     * When class changes, reset section.
     */
    this.selectedSectionId = null;

    this.applyFilters();
  }


  /* =========================================================
     SECTION FILTER
     ========================================================= */

  get filteredSections(): Section[] {

    if (this.selectedClassId === null) {

      return this.sections;
    }

    return this.sections.filter(
      (section: Section) =>
        section.classRoomId ===
        this.selectedClassId
    );
  }


  /* =========================================================
     SESSION CHANGE
     ========================================================= */

  onSessionChange(): void {

    this.currentPage = 0;

    this.applyFilters();
  }


  /* =========================================================
     SECTION CHANGE
     ========================================================= */

  onSectionChange(): void {

    this.currentPage = 0;

    this.applyFilters();
  }


  /* =========================================================
     PAGINATION
     ========================================================= */

  previousPage(): void {

    if (this.currentPage <= 0) {
      return;
    }

    this.currentPage--;

    this.loadEnrollments();
  }


  nextPage(): void {

    if (
      this.currentPage >=
      this.totalPages - 1
    ) {
      return;
    }

    this.currentPage++;

    this.loadEnrollments();
  }


  goToPage(page: number): void {

    if (
      page < 0 ||
      page >= this.totalPages
    ) {
      return;
    }

    this.currentPage = page;

    this.loadEnrollments();
  }


  get pages(): number[] {

    return Array.from(
      {
        length: this.totalPages
      },
      (_, index) => index
    );
  }


  /* =========================================================
     VIEW
     ========================================================= */

  viewEnrollment(
    enrollment: StudentEnrollmentRecord
  ): void {

    this.router.navigate([
      '/students/enrollment',
      enrollment.id
    ]);
  }


  /* =========================================================
     EDIT
     ========================================================= */

  editEnrollment(
    enrollment: StudentEnrollmentRecord
  ): void {

    this.router.navigate([
      '/students/enrollment',
      enrollment.id,
      'edit'
    ]);
  }


  /* =========================================================
     ACTIVATE
     ========================================================= */

  activateEnrollment(
    enrollment: StudentEnrollmentRecord
  ): void {

    if (
      !confirm(
        `Activate enrollment for ${this.getStudentName(enrollment)}?`
      )
    ) {
      return;
    }

    this.loading = true;

    this.enrollmentService
      .activateEnrollment(enrollment.id)
      .subscribe({

        next: () => {

          this.successMessage =
            'Student enrollment activated successfully.';

          this.loadEnrollments();
        },

        error: (error: unknown) => {

          console.error(
            'Failed to activate enrollment',
            error
          );

          this.loading = false;

          this.errorMessage =
            'Unable to activate enrollment.';
        }
      });
  }


  /* =========================================================
     DEACTIVATE
     ========================================================= */

  deactivateEnrollment(
    enrollment: StudentEnrollmentRecord
  ): void {

    if (
      !confirm(
        `Deactivate enrollment for ${this.getStudentName(enrollment)}?`
      )
    ) {
      return;
    }

    this.loading = true;

    this.enrollmentService
      .deactivateEnrollment(enrollment.id)
      .subscribe({

        next: () => {

          this.successMessage =
            'Student enrollment deactivated successfully.';

          this.loadEnrollments();
        },

        error: (error: unknown) => {

          console.error(
            'Failed to deactivate enrollment',
            error
          );

          this.loading = false;

          this.errorMessage =
            'Unable to deactivate enrollment.';
        }
      });
  }


  /* =========================================================
     DELETE
     ========================================================= */

  deleteEnrollment(
    enrollment: StudentEnrollmentRecord
  ): void {

    if (
      !confirm(
        `Delete enrollment for ${this.getStudentName(enrollment)}?`
      )
    ) {
      return;
    }

    this.loading = true;

    this.enrollmentService
      .deleteEnrollment(enrollment.id)
      .subscribe({

        next: () => {

          this.successMessage =
            'Student enrollment deleted successfully.';

          this.loadEnrollments();
        },

        error: (error: unknown) => {

          console.error(
            'Failed to delete enrollment',
            error
          );

          this.loading = false;

          this.errorMessage =
            'Unable to delete enrollment.';
        }
      });
  }


  /* =========================================================
     HELPERS
     ========================================================= */

  getStudentName(
    enrollment: StudentEnrollmentRecord
  ): string {

    return enrollment.studentName ??
      'Student';
  }


  refresh(): void {

    this.loadEnrollments();
  }


  enrollStudent(): void {

    this.router.navigate([
      '/students/enrollment/new'
    ]);
  }

  onSearchChange(): void {
    this.currentPage = 0;
    this.applyFilters();
  }

  getStatusLabel(status: EnrollmentStatus): string {

    switch (status) {

      case 'ACTIVE':
        return 'Active';

      case 'PROMOTED':
        return 'Promoted';

      case 'TRANSFERRED':
        return 'Transferred';

      case 'PASSED':
        return 'Passed';

      case 'FAILED':
        return 'Failed';

      case 'DROPPED':
        return 'Dropped';

      default:
        return status;
    }
  }


  getStatusClass(status: EnrollmentStatus): string {

    switch (status) {

      case 'ACTIVE':
        return 'status-active';

      case 'PROMOTED':
        return 'status-promoted';

      case 'TRANSFERRED':
        return 'status-transferred';

      case 'PASSED':
        return 'status-passed';

      case 'FAILED':
        return 'status-failed';

      case 'DROPPED':
        return 'status-dropped';

      default:
        return 'status-default';
    }
  }
}
