import { FormsModule } from '@angular/forms';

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
  Router
} from '@angular/router';

import {
  MatIconModule
} from '@angular/material/icon';

import {
  SubjectService
} from '../../services/subject.service';

import {
  Subject
} from '../../models/subject.model';

import { AuthService } from '../../../../../core/auth/auth';


@Component({
  selector: 'app-subject',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],

  templateUrl: './subject-list.html',
  styleUrl: './subject-list.scss'
})
export class SubjectComponent implements OnInit {

  // =========================================================
  // DEPENDENCIES
  // =========================================================

  private readonly subjectService =
    inject(SubjectService);

  private readonly authService =
    inject(AuthService);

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

  allSubjects: Subject[] = [];

  subjects: Subject[] = [];


  // =========================================================
  // SEARCH / FILTER
  // =========================================================

  searchText = '';

  statusFilter:
    | 'ALL'
    | 'ACTIVE'
    | 'INACTIVE' = 'ALL';


  // =========================================================
  // PAGINATION
  // =========================================================

  currentPage = 0;

  pageSize = 10;

  totalElements = 0;

  totalPages = 0;


  // =========================================================
  // STATE
  // =========================================================

  loading = false;

  errorMessage = '';

  successMessage = '';


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {
    const organizationId = Number(
      this.authService.getUser()?.organizationId
    );

    if (!Number.isInteger(organizationId) || organizationId <= 0) {
      this.errorMessage = 'Organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = organizationId;
    this.loadSubjects();
  }


  // =========================================================
  // LOAD SUBJECTS
  // =========================================================

  loadSubjects(): void {

    this.loading = true;

    this.errorMessage = '';

    this.successMessage = '';

    this.subjectService
      .getSubjects()
      .subscribe({

        next: (response: Subject[]) => {

          const organizationId = this.organizationId;

          this.allSubjects =
            (response ?? [])
              .filter(subject =>
                organizationId !== null &&
                Number(subject.organizationId) === organizationId
              )
              .sort((a, b) =>
                (a.name ?? '').localeCompare(b.name ?? '')
              );

          this.currentPage = 0;

          this.applyFilters();

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error: any) => {

          console.error(
            'Failed to load subjects:',
            error
          );

          this.allSubjects = [];

          this.subjects = [];

          this.totalElements = 0;

          this.totalPages = 0;

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Failed to load subjects.';

          this.cdr.detectChanges();
        }

      });
  }


  // =========================================================
  // SEARCH
  // =========================================================

  onSearchInput(): void {

    this.currentPage = 0;

    this.applyFilters();
  }


  // =========================================================
  // STATUS FILTER
  // =========================================================

  onStatusChange(): void {

    this.currentPage = 0;

    this.applyFilters();
  }


  // =========================================================
  // APPLY FILTERS
  // =========================================================

  private applyFilters(): void {

    const search =
      this.searchText
        .trim()
        .toLowerCase();


    let filtered =
      [...this.allSubjects];


    // -------------------------------------------------------
    // SEARCH
    // -------------------------------------------------------

    if (search) {

      filtered =
        filtered.filter(subject => {

          const name =
            subject.name
              ?.toLowerCase() ?? '';

          const code =
            subject.code
              ?.toLowerCase() ?? '';

          const description =
            subject.description
              ?.toLowerCase() ?? '';

          const academicSession =
            subject.academicSessionName
              ?.toLowerCase() ?? '';

          return (
            name.includes(search) ||
            code.includes(search) ||
            description.includes(search) ||
            academicSession.includes(search)
          );
        });
    }


    // -------------------------------------------------------
    // STATUS
    // -------------------------------------------------------

    if (
      this.statusFilter === 'ACTIVE'
    ) {

      filtered =
        filtered.filter(
          subject => subject.active
        );
    }


    if (
      this.statusFilter === 'INACTIVE'
    ) {

      filtered =
        filtered.filter(
          subject => !subject.active
        );
    }


    // -------------------------------------------------------
    // PAGINATION
    // -------------------------------------------------------

    this.totalElements =
      filtered.length;

    this.totalPages =
      Math.ceil(
        this.totalElements /
        this.pageSize
      );


    if (
      this.currentPage >=
      this.totalPages &&
      this.totalPages > 0
    ) {

      this.currentPage =
        this.totalPages - 1;
    }


    const startIndex =
      this.currentPage *
      this.pageSize;

    const endIndex =
      startIndex +
      this.pageSize;


    this.subjects =
      filtered.slice(
        startIndex,
        endIndex
      );
  }


  // =========================================================
  // PAGINATION
  // =========================================================

  goToPage(page: number): void {

    if (
      page < 0 ||
      page >= this.totalPages
    ) {
      return;
    }

    this.currentPage = page;

    this.applyFilters();
  }


  previousPage(): void {

    if (this.currentPage > 0) {

      this.currentPage--;

      this.applyFilters();
    }
  }


  nextPage(): void {

    if (
      this.currentPage <
      this.totalPages - 1
    ) {

      this.currentPage++;

      this.applyFilters();
    }
  }


  get pageNumbers(): number[] {

    return Array.from(
      {
        length: this.totalPages
      },
      (_, index) => index
    );
  }


  // =========================================================
  // CREATE
  // =========================================================

  addSubject(): void {

    this.router.navigate([
      '/academics/subjects/create'
    ]);
  }


  // =========================================================
  // VIEW
  // =========================================================

  viewSubject(subject: Subject): void {

    this.router.navigate([
      '/academics/subjects/view',
      subject.id
    ]);
  }


  // =========================================================
  // EDIT
  // =========================================================

  editSubject(subject: Subject): void {

    this.router.navigate([
      '/academics/subjects/edit',
      subject.id
    ]);
  }


  // =========================================================
  // ACTIVATE / DEACTIVATE
  // =========================================================

  toggleStatus(subject: Subject): void {

    this.errorMessage = '';

    this.successMessage = '';


    const operation =
      subject.active
        ? this.subjectService
            .deactivateSubject(subject.id)
        : this.subjectService
            .activateSubject(subject.id);


    operation.subscribe({

      next: (
        updatedSubject: Subject
      ) => {

        const index =
          this.allSubjects.findIndex(
            item =>
              item.id === subject.id
          );


        if (index !== -1) {

          this.allSubjects[index] =
            updatedSubject;
        }


        this.successMessage =
          updatedSubject.active
            ? 'Subject activated successfully.'
            : 'Subject deactivated successfully.';


        this.applyFilters();


        setTimeout(() => {

          this.successMessage = '';

          this.cdr.detectChanges();

        }, 3000);
      },


      error: (error: any) => {

        console.error(
          'Failed to update subject status:',
          error
        );

        this.errorMessage =
          error?.error?.message ||
          'Failed to update subject status.';

        this.cdr.detectChanges();
      }

    });
  }


  // =========================================================
  // REFRESH
  // =========================================================

  refresh(): void {

    this.searchText = '';

    this.statusFilter = 'ALL';

    this.currentPage = 0;

    this.loadSubjects();
    this.cdr.detectChanges();
  }


  // =========================================================
  // DISPLAY RANGE
  // =========================================================

  get displayStart(): number {

    if (
      this.totalElements === 0
    ) {
      return 0;
    }


    return (
      this.currentPage *
      this.pageSize
    ) + 1;
  }


  get displayEnd(): number {

    return Math.min(
      (
        this.currentPage *
        this.pageSize
      ) + this.pageSize,
      this.totalElements
    );
  }


  // =========================================================
  // TRACK BY
  // =========================================================

  trackBySubjectId(
    index: number,
    subject: Subject
  ): number {

    return subject.id;
  }

}
