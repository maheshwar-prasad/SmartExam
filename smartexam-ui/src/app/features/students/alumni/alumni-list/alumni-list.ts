import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  Alumni,
  AlumniStatus,
  PageResponse
} from '../alumni.model';

import { AlumniService } from '../alumni.service';


@Component({
  selector: 'app-alumni-list',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule
  ],

  templateUrl: './alumni-list.html',
  styleUrl: './alumni-list.scss'
})
export class AlumniList implements OnInit {

  private readonly alumniService =
    inject(AlumniService);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);


  alumni: Alumni[] = [];

  loading = false;

  errorMessage = '';

  successMessage = '';

  searchText = '';

  statusFilter: AlumniStatus | '' = '';

  graduationYearFilter: number | '' = '';

  page = 0;

  size = 20;

  totalElements = 0;

  totalPages = 0;


  ngOnInit(): void {
    this.loadAlumni();
  }


  // =========================================================
  // Load Alumni
  // =========================================================

  loadAlumni(): void {

    this.loading = true;

    this.errorMessage = '';

    this.alumniService
      .getAll(this.page, this.size)
      .subscribe({

        next: response => {

          this.alumni =
            response.content ?? [];

          this.totalElements =
            response.totalElements ?? 0;

          this.totalPages =
            response.totalPages ?? 0;

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: error => {

          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to load alumni.';

          this.cdr.detectChanges();
        }
      });
  }


  // =========================================================
  // Filtered Alumni
  // =========================================================

  get filteredAlumni(): Alumni[] {

    let result = [...this.alumni];


    // Search
    const search =
      this.searchText
        .trim()
        .toLowerCase();

    if (search) {

      result =
        result.filter(alumni => {

          const text = [
            alumni.studentName,
            alumni.studentCode,
            alumni.admissionNo,
            alumni.email,
            alumni.mobile,
            alumni.currentOrganization,
            alumni.currentCity
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          return text.includes(search);
        });
    }


    // Status
    if (this.statusFilter) {

      result =
        result.filter(
          alumni =>
            alumni.status === this.statusFilter
        );
    }


    // Graduation year
    if (this.graduationYearFilter) {

      result =
        result.filter(
          alumni =>
            alumni.graduationYear ===
            Number(this.graduationYearFilter)
        );
    }


    return result;
  }


  // =========================================================
  // Graduation Years
  // =========================================================

  get graduationYears(): number[] {

    const years =
      this.alumni
        .map(a => a.graduationYear)
        .filter(
          (year): year is number =>
            year !== undefined &&
            year !== null
        );

    return [...new Set(years)]
      .sort((a, b) => b - a);
  }


  // =========================================================
  // Clear Filters
  // =========================================================

  clearFilters(): void {

    this.searchText = '';

    this.statusFilter = '';

    this.graduationYearFilter = '';
  }


  // =========================================================
  // Add Alumni
  // =========================================================

  addAlumni(): void {

    this.router.navigate([
      '/students/alumni/new'
    ]);
  }


  // =========================================================
  // View
  // =========================================================

  viewAlumni(id: number): void {

    this.router.navigate([
      '/students/alumni',
      id
    ]);
  }


  // =========================================================
  // Edit
  // =========================================================

  editAlumni(id: number): void {

    this.router.navigate([
      '/students/alumni',
      id,
      'edit'
    ]);
  }


  // =========================================================
  // Activate
  // =========================================================

  activateAlumni(alumni: Alumni): void {

    if (!confirm(
      `Activate ${alumni.studentName ?? 'this alumni'}?`
    )) {
      return;
    }


    this.alumniService
      .activate(alumni.id)
      .subscribe({

        next: () => {

          this.successMessage =
            'Alumni activated successfully.';

          this.errorMessage = '';

          this.loadAlumni();

          setTimeout(() => {
            this.successMessage = '';
            this.cdr.detectChanges();
          }, 3000);
        },

        error: error => {

          this.errorMessage =
            error?.error?.message ??
            'Unable to activate alumni.';

          this.cdr.detectChanges();
        }
      });
  }


  // =========================================================
  // Deactivate
  // =========================================================

  deactivateAlumni(alumni: Alumni): void {

    if (!confirm(
      `Deactivate ${alumni.studentName ?? 'this alumni'}?`
    )) {
      return;
    }


    this.alumniService
      .deactivate(alumni.id)
      .subscribe({

        next: () => {

          this.successMessage =
            'Alumni deactivated successfully.';

          this.errorMessage = '';

          this.loadAlumni();

          setTimeout(() => {
            this.successMessage = '';
            this.cdr.detectChanges();
          }, 3000);
        },

        error: error => {

          this.errorMessage =
            error?.error?.message ??
            'Unable to deactivate alumni.';

          this.cdr.detectChanges();
        }
      });
  }


  // =========================================================
  // Pagination
  // =========================================================

  previousPage(): void {

    if (this.page <= 0) {
      return;
    }

    this.page--;

    this.loadAlumni();
  }


  nextPage(): void {

    if (this.page >= this.totalPages - 1) {
      return;
    }

    this.page++;

    this.loadAlumni();
  }


  goToPage(pageNumber: number): void {

    if (
      pageNumber < 0 ||
      pageNumber >= this.totalPages
    ) {
      return;
    }

    this.page = pageNumber;

    this.loadAlumni();
  }


  // =========================================================
  // Page Numbers
  // =========================================================

  get pageNumbers(): number[] {

    const pages: number[] = [];

    const maxPages = Math.min(
      this.totalPages,
      5
    );

    for (let i = 0; i < maxPages; i++) {
      pages.push(i);
    }

    return pages;
  }


  // =========================================================
  // Helpers
  // =========================================================

  getInitials(
    name?: string
  ): string {

    if (!name) {
      return '?';
    }

    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(
        part =>
          part.charAt(0).toUpperCase()
      )
      .join('');
  }


  trackById(
    _index: number,
    alumni: Alumni
  ): number {

    return alumni.id;
  }
}
