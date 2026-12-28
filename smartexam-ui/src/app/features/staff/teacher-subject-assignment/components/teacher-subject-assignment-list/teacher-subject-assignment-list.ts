import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';

import { FormsModule } from '@angular/forms';

import { Router } from '@angular/router';

import {
  TeacherSubjectAssignmentService
} from '../../services/teacher-subject-assignment.service';

import {
  TeacherSubjectAssignment as Assignment
} from '../../models/teacher-subject-assignment.model';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-teacher-subject-assignment-list',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],

  templateUrl:
    './teacher-subject-assignment-list.html',

  styleUrl:
    './teacher-subject-assignment-list.scss',

  changeDetection:
    ChangeDetectionStrategy.Default
})
export class TeacherSubjectAssignmentListComponent
  implements OnInit {


  // ============================================================
  // ORGANIZATION
  // ============================================================

  readonly organizationId = 1;


  // ============================================================
  // DATA
  // ============================================================

  allAssignments: Assignment[] = [];

  assignments: Assignment[] = [];


  // ============================================================
  // SEARCH / FILTER
  // ============================================================

  searchTerm = '';

  statusFilter:
    'ALL' |
    'ACTIVE' |
    'INACTIVE' = 'ALL';


  // ============================================================
  // PAGINATION
  // ============================================================

  currentPage = 0;

  pageSize = 10;

  totalPages = 0;

  totalElements = 0;


  // ============================================================
  // STATE
  // ============================================================

  loading = false;

  errorMessage = '';


  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor(
    private readonly assignmentService:
      TeacherSubjectAssignmentService,

    private readonly router: Router,

    private readonly cdr:
      ChangeDetectorRef
  ) {}


  // ============================================================
  // INIT
  // ============================================================

  ngOnInit(): void {

    this.loadAssignments();

  }
  getDisplayedTo(): number {
    return Math.min(
      (this.currentPage + 1) * this.pageSize,
      this.totalElements
    );
  }

  // ============================================================
  // LOAD ASSIGNMENTS
  // ============================================================

  loadAssignments(): void {

    this.loading = true;

    this.errorMessage = '';

    this.assignmentService
      .getAssignments()
      .subscribe({

        next: (response) => {

          this.allAssignments =
            response ?? [];

          this.applyFilters();

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load teacher subject assignments:',
            error
          );

          this.allAssignments = [];

          this.assignments = [];

          this.totalElements = 0;

          this.totalPages = 0;

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Failed to load teacher subject assignments.';

          this.cdr.detectChanges();
        }

      });
  }


  // ============================================================
  // SEARCH INPUT
  // ============================================================

  onSearchInput(): void {

    this.currentPage = 0;

    this.applyFilters();
  }


  // ============================================================
  // STATUS CHANGE
  // ============================================================

  onStatusChange(): void {

    this.currentPage = 0;

    this.applyFilters();
  }


  // ============================================================
  // APPLY FILTERS
  // ============================================================

  private applyFilters(): void {

    const keyword =
      this.searchTerm
        .trim()
        .toLowerCase();


    let filtered =
      [...this.allAssignments];


    // ==========================================================
    // SEARCH
    // ==========================================================

    if (keyword) {

      filtered =
        filtered.filter(
          (assignment) => {

            const teacherName =
              assignment.teacherName
                ?.toLowerCase() ?? '';

            const subjectName =
              assignment.subjectName
                ?.toLowerCase() ?? '';

            const classRoomName =
              assignment.classRoomName
                ?.toLowerCase() ?? '';

            const sectionName =
              assignment.sectionName
                ?.toLowerCase() ?? '';

            const academicSessionName =
              assignment.academicSessionName
                ?.toLowerCase() ?? '';


            return (

              teacherName.includes(keyword) ||

              subjectName.includes(keyword) ||

              classRoomName.includes(keyword) ||

              sectionName.includes(keyword) ||

              academicSessionName.includes(keyword)

            );
          }
        );
    }


    // ==========================================================
    // STATUS
    // ==========================================================

    if (this.statusFilter === 'ACTIVE') {

      filtered =
        filtered.filter(
          assignment => assignment.active === true
        );

    } else if (
      this.statusFilter === 'INACTIVE'
    ) {

      filtered =
        filtered.filter(
          assignment => assignment.active === false
        );
    }


    // ==========================================================
    // TOTAL
    // ==========================================================

    this.totalElements =
      filtered.length;


    // ==========================================================
    // LOCAL PAGINATION
    // ==========================================================

    this.totalPages =
      this.totalElements === 0
        ? 0
        : Math.ceil(
            this.totalElements /
            this.pageSize
          );


    if (
      this.totalPages > 0 &&
      this.currentPage >= this.totalPages
    ) {

      this.currentPage =
        this.totalPages - 1;
    }


    const start =
      this.currentPage *
      this.pageSize;

    const end =
      start +
      this.pageSize;


    this.assignments =
      filtered.slice(start, end);
  }


  // ============================================================
  // PREVIOUS PAGE
  // ============================================================

  previousPage(): void {

    if (this.currentPage <= 0) {
      return;
    }

    this.currentPage--;

    this.applyFilters();
  }


  // ============================================================
  // NEXT PAGE
  // ============================================================

  nextPage(): void {

    if (
      this.totalPages === 0 ||
      this.currentPage >=
        this.totalPages - 1
    ) {
      return;
    }

    this.currentPage++;

    this.applyFilters();
  }


  // ============================================================
  // REFRESH
  // ============================================================

  refresh(): void {

    this.searchTerm = '';

    this.statusFilter = 'ALL';

    this.currentPage = 0;

    this.loadAssignments();
  }


  // ============================================================
  // CREATE
  // ============================================================

  createAssignment(): void {

    this.router.navigate([
      '/staff/teacher-subject-assignments/create'
    ]);
  }


  // ============================================================
  // VIEW
  // ============================================================

  viewAssignment(id: number): void {

    this.router.navigate([
      '/staff/teacher-subject-assignments/view',
      id
    ]);
  }


  // ============================================================
  // EDIT
  // ============================================================

  editAssignment(id: number): void {

    this.router.navigate([
      '/staff/teacher-subject-assignments/edit',
      id
    ]);
  }


  // ============================================================
  // ACTIVATE / DEACTIVATE
  // ============================================================

  toggleStatus(
    assignment: Assignment
  ): void {

    if (!assignment.id) {
      return;
    }


    const action$ =
      assignment.active

        ? this.assignmentService
            .deactivateAssignment(
              assignment.id
            )

        : this.assignmentService
            .activateAssignment(
              assignment.id
            );


    this.loading = true;

    this.errorMessage = '';


    action$.subscribe({

      next: (updatedAssignment) => {

        const index =
          this.allAssignments.findIndex(
            item =>
              item.id ===
              assignment.id
          );


        if (index !== -1) {

          this.allAssignments[index] =
            updatedAssignment;
        }


        this.applyFilters();

        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Failed to update assignment status:',
          error
        );

        this.loading = false;

        this.errorMessage =
          error?.error?.message ||
          'Failed to update assignment status.';

        this.cdr.detectChanges();
      }

    });
  }


  // ============================================================
  // DELETE
  // ============================================================

  deleteAssignment(
    assignment: Assignment
  ): void {

    if (!assignment.id) {
      return;
    }


    const confirmed =
      window.confirm(
        `Are you sure you want to delete the assignment of ` +
        `${this.getTeacherName(assignment)} ` +
        `for ${this.getSubjectName(assignment)}?`
      );


    if (!confirmed) {
      return;
    }


    this.loading = true;

    this.errorMessage = '';


    this.assignmentService
      .deleteAssignment(assignment.id)
      .subscribe({

        next: () => {

          this.allAssignments =
            this.allAssignments.filter(
              item =>
                item.id !== assignment.id
            );

          this.applyFilters();

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to delete assignment:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Failed to delete assignment.';

          this.cdr.detectChanges();
        }

      });
  }


  // ============================================================
  // TEACHER NAME
  // ============================================================

  getTeacherName(
    assignment: Assignment
  ): string {

    return (
      assignment.teacherName ||
      `Teacher #${assignment.teacherId}`
    );
  }


  // ============================================================
  // SUBJECT NAME
  // ============================================================

  getSubjectName(
    assignment: Assignment
  ): string {

    return (
      assignment.subjectName ||
      `Subject #${assignment.subjectId}`
    );
  }


  // ============================================================
  // CLASS ROOM
  // ============================================================

  getClassRoomName(
    assignment: Assignment
  ): string {

    return (
      assignment.classRoomName ||
      `Class #${assignment.classRoomId}`
    );
  }


  // ============================================================
  // SECTION
  // ============================================================

  getSectionName(
    assignment: Assignment
  ): string {

    return (
      assignment.sectionName ||
      `Section #${assignment.sectionId}`
    );
  }


  // ============================================================
  // ACADEMIC SESSION
  // ============================================================

  getAcademicSessionName(
    assignment: Assignment
  ): string {

    return (
      assignment.academicSessionName ||
      `Session #${assignment.academicSessionId}`
    );
  }


  // ============================================================
  // CLASS TEACHER LABEL
  // ============================================================

  getClassTeacherLabel(
    value: boolean
  ): string {

    return value
      ? 'Yes'
      : 'No';
  }


  // ============================================================
  // STATUS LABEL
  // ============================================================

  getStatusLabel(
    active: boolean
  ): string {

    return active
      ? 'Active'
      : 'Inactive';
  }
}
