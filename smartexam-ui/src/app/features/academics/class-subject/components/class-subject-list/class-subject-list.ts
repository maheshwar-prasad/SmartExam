import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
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
  ClassSubject
} from '../../models/class-subject.model';

import {
  ClassSubjectService
} from '../../services/class-subject.service';
import { AuthService } from '../../../../../core/auth/auth';


@Component({
  selector: 'app-class-subject-list',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],

  templateUrl:
    './class-subject-list.html',

  styleUrl:
    './class-subject-list.scss'
})
export class ClassSubjectListComponent
  implements OnInit {

  private readonly classSubjectService =
    inject(ClassSubjectService);

  private readonly authService = inject(AuthService);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // =========================================================
  // CONSTANTS
  // =========================================================

  organizationId: number | null = null;


  // =========================================================
  // DATA
  // =========================================================

  classSubjects: ClassSubject[] = [];

  filteredClassSubjects: ClassSubject[] = [];


  // =========================================================
  // STATE
  // =========================================================

  loading = false;

  errorMessage = '';

  searchText = '';

  statusFilter:
    | 'ALL'
    | 'ACTIVE'
    | 'INACTIVE' = 'ALL';


  // =========================================================
  // PAGINATION
  // =========================================================

  currentPage = 1;

  pageSize = 5;


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {
    const user = this.authService.getUser();
    const organizationId = Number(user?.organizationId);

    if (!user?.userId || !Number.isInteger(organizationId) || organizationId <= 0) {
      this.errorMessage = 'Your organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = organizationId;
    this.loadClassSubjects();
  }


  // =========================================================
  // LOAD
  // =========================================================

  loadClassSubjects(): void {

    if (this.organizationId === null) {
      this.errorMessage = 'Your organization information is missing. Please log in again.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.classSubjectService
      .getClassSubjects()
      .subscribe({

        next: (response) => {

          // The backend already enforces tenant isolation.
          // Keep a defensive UI filter, but never hardcode an organization ID.
          this.classSubjects = (response ?? []).filter(
            item => Number(item.organizationId) === this.organizationId
          );

          this.applyFilters();

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load class subjects:',
            error
          );

          this.classSubjects = [];

          this.filteredClassSubjects = [];

          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to load class subjects.';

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

    this.filteredClassSubjects =
      this.classSubjects.filter(item => {

        // -------------------------
        // STATUS
        // -------------------------

        if (
          this.statusFilter === 'ACTIVE' &&
          !item.active
        ) {
          return false;
        }

        if (
          this.statusFilter === 'INACTIVE' &&
          item.active
        ) {
          return false;
        }


        // -------------------------
        // SEARCH
        // -------------------------

        if (!search) {
          return true;
        }

        return (

          item.classRoomName
            ?.toLowerCase()
            .includes(search)

          ||

          item.subjectName
            ?.toLowerCase()
            .includes(search)

          ||

          item.subjectCode
            ?.toLowerCase()
            .includes(search)

          ||

          item.academicSessionName
            ?.toLowerCase()
            .includes(search)

        );
      });

    this.currentPage = 1;
  }


  // =========================================================
  // SEARCH
  // =========================================================

  onSearch(): void {

    this.applyFilters();

  }


  // =========================================================
  // STATUS
  // =========================================================

  onStatusChange(): void {

    this.applyFilters();

  }


  // =========================================================
  // PAGINATION
  // =========================================================

  get totalPages(): number {

    return Math.max(
      1,
      Math.ceil(
        this.filteredClassSubjects.length /
        this.pageSize
      )
    );
  }


  get paginatedClassSubjects():
    ClassSubject[] {

    const startIndex =
      (this.currentPage - 1) *
      this.pageSize;

    const endIndex =
      startIndex +
      this.pageSize;

    return this.filteredClassSubjects.slice(
      startIndex,
      endIndex
    );
  }


  get displayedEndIndex(): number {

    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredClassSubjects.length
    );
  }


  previousPage(): void {

    if (this.currentPage > 1) {

      this.currentPage--;

    }
  }


  nextPage(): void {

    if (
      this.currentPage <
      this.totalPages
    ) {

      this.currentPage++;

    }
  }


  goToPage(page: number): void {

    if (
      page >= 1 &&
      page <= this.totalPages
    ) {

      this.currentPage = page;

    }
  }


  get pageNumbers(): number[] {

    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }


  // =========================================================
  // VIEW
  // =========================================================

  viewClassSubject(
    id: number
  ): void {

    this.router.navigate([
      '/academics/class-subjects/view',
      id
    ]);

  }


  // =========================================================
  // EDIT
  // =========================================================

  editClassSubject(
    id: number
  ): void {

    this.router.navigate([
      '/academics/class-subjects/edit',
      id
    ]);

  }


  // =========================================================
  // ACTIVATE / DEACTIVATE
  // =========================================================

  toggleStatus(
    item: ClassSubject
  ): void {

    if (!item.id) {
      return;
    }

    const request$ =
      item.active
        ? this.classSubjectService
            .deactivateClassSubject(item.id)
        : this.classSubjectService
            .activateClassSubject(item.id);

    request$.subscribe({

      next: () => {

        item.active =
          !item.active;

        this.applyFilters();

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Failed to change class subject status:',
          error
        );

        this.errorMessage =
          error?.error?.message ??
          'Unable to change status.';

        this.cdr.detectChanges();
      }

    });
  }


  // =========================================================
  // CREATE
  // =========================================================

  createClassSubject(): void {

    this.router.navigate([
      '/academics/class-subjects/create'
    ]);

  }


  // =========================================================
  // TRACK BY
  // =========================================================

  trackById(
    index: number,
    item: ClassSubject
  ): number {

    return item.id;

  }

   // =========================================================
      // REFRESH
      // =========================================================

      refresh(): void {

        this.statusFilter = 'ACTIVE';
        this.currentPage = 1;
        this.loadClassSubjects();
        this.cdr.detectChanges();
      }

}
