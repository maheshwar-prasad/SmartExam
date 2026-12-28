import {
  CommonModule
} from '@angular/common';

import {
  Component,
  OnInit,
  inject,ChangeDetectorRef
} from '@angular/core';

import {
  FormsModule
} from '@angular/forms';

import {
  Router
} from '@angular/router';

import {
  AcademicYear,
  PageResponse
} from './models/academic-year.model';

import {
  AcademicYearService
} from './services/academic-year.service';

import {
  finalize
} from 'rxjs';

@Component({
  selector: 'app-academic-year',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './academic-year.html',
  styleUrl: './academic-year.scss'
})
export class AcademicYearComponent
  implements OnInit {

  private readonly academicYearService =
    inject(AcademicYearService);

  private readonly router =
    inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly organizationId = 1;

  academicYears: AcademicYear[] = [];

  loading = false;
  deleting = false;

  errorMessage = '';
  successMessage = '';

  searchText = '';
  selectedStatus = '';

  currentPage = 0;
  pageSize = 10;

  totalElements = 0;
  totalPages = 0;

  sortBy = 'startDate';
  direction: 'asc' | 'desc' = 'desc';

  ngOnInit(): void {
    this.loadAcademicYears();
  }

  loadAcademicYears(): void {
    this.loading = true;
    this.errorMessage = '';

    this.academicYearService
      .getAcademicYears({
        organizationId: this.organizationId,
        page: this.currentPage,
        size: this.pageSize,
        sortBy: this.sortBy,
        direction: this.direction
      })
      .pipe(
        finalize(() => {
          this.loading = false;
           this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          console.log(
            'Academic Year API response:',
            response
          );

          this.academicYears =
            response?.content ?? [];

          this.totalElements =
            response?.totalElements ??
            this.academicYears.length;

          this.totalPages =
            response?.totalPages ??
            Math.ceil(
              this.totalElements / this.pageSize
            );
        },

        error: (error) => {
          console.error(
            'Error loading academic years:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to load academic years.';
        }
      });
  }

  get filteredAcademicYears(): AcademicYear[] {
    const search =
      this.searchText
        .trim()
        .toLowerCase();

    return this.academicYears.filter(
      (academicYear) => {

        const matchesSearch =
          !search ||
          academicYear.name
            .toLowerCase()
            .includes(search) ||
          academicYear.code
            .toLowerCase()
            .includes(search);

        const matchesStatus =
          !this.selectedStatus ||
          (
            this.selectedStatus === 'ACTIVE' &&
            academicYear.active
          ) ||
          (
            this.selectedStatus === 'INACTIVE' &&
            !academicYear.active
          );

        return matchesSearch && matchesStatus;
      }
    );
  }

  onSearchChange(): void {
    // Search is performed on the loaded records.
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedStatus = '';
  }

  refresh(): void {
    this.loadAcademicYears();
  }

  createAcademicYear(): void {
    this.router.navigate([
      '/institution/academic-years/create'
    ]);
  }

  viewAcademicYear(
    academicYear: AcademicYear
  ): void {
    this.router.navigate([
      '/institution/academic-years/view',
      academicYear.id
    ]);
  }

  editAcademicYear(
    academicYear: AcademicYear
  ): void {
    this.router.navigate([
      '/institution/academic-years/edit',
      academicYear.id
    ]);
  }

  deleteAcademicYear(
    academicYear: AcademicYear
  ): void {

    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${academicYear.name}"?`
      );

    if (!confirmed) {
      return;
    }

    this.deleting = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.academicYearService
      .deleteAcademicYear(
        academicYear.id,
        this.organizationId
      )
      .subscribe({
        next: () => {
          this.deleting = false;

          this.successMessage =
            'Academic year deleted successfully.';

          this.loadAcademicYears();
        },

        error: (error) => {
          console.error(
            'Error deleting academic year:',
            error
          );

          this.deleting = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to delete academic year.';
        }
      });
  }

  toggleSort(): void {
    this.direction =
      this.direction === 'asc'
        ? 'desc'
        : 'asc';

    this.loadAcademicYears();
  }

  previousPage(): void {
    if (this.currentPage <= 0) {
      return;
    }

    this.currentPage--;
    this.loadAcademicYears();
  }

  nextPage(): void {
    if (
      this.currentPage >=
      this.totalPages - 1
    ) {
      return;
    }

    this.currentPage++;
    this.loadAcademicYears();
  }

  getStartRecord(): number {
    if (this.totalElements === 0) {
      return 0;
    }

    return (
      this.currentPage * this.pageSize
    ) + 1;
  }

  getEndRecord(): number {
    return Math.min(
      (
        this.currentPage + 1
      ) * this.pageSize,
      this.totalElements
    );
  }

  trackById(
    index: number,
    academicYear: AcademicYear
  ): number {
    return academicYear.id;
  }
}
