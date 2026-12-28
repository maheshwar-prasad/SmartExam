import { CommonModule } from '@angular/common';
import { Component, OnInit, inject , ChangeDetectorRef} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { CourseService } from './services/course.service';
import {
  Course,
  CourseType
} from './models/course.model';

@Component({
  selector: 'app-course',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './courses.html',
  styleUrl: './courses.scss'
})
export class CourseComponent implements OnInit {

  private readonly courseService = inject(CourseService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  courses: Course[] = [];
  allCourses: Course[] = [];
  loading = false;
  errorMessage = '';

  searchText = '';
  selectedCourseType = '';
  selectedStatus = '';

  courseTypes: CourseType[] = [
    'CORE',
    'ELECTIVE',
    'PRACTICAL',
    'LAB',
    'PROJECT',
    'OTHER'
  ];

  currentPage = 0;
  pageSize = 10;

  totalElements = 0;
  totalPages = 0;

  sortBy = 'name';
  direction: 'asc' | 'desc' = 'asc';

  readonly organizationId = 1;

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading = true;
    this.errorMessage = '';

    this.courseService.getCourses({
      organizationId: this.organizationId,

      // Fetch all records for frontend filtering
      page: 0,
      size: 1000,

      sortBy: this.sortBy,
      direction: this.direction
    }).subscribe({
      next: (response) => {
        this.allCourses = response.content ?? [];

        this.currentPage = 0;

        this.applyFilters();

        this.loading = false;
         this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Error loading courses:', error);

        this.loading = false;
         this.cdr.detectChanges();
        this.errorMessage =
          error?.error?.message ||
          'Unable to load courses.';
      }
    });
  }
//   loadCourses(): void {
//     this.loading = true;
//     this.errorMessage = '';
//
//     this.courseService.getCourses({
//       organizationId: this.organizationId,
//       page: this.currentPage,
//       size: this.pageSize,
//       sortBy: this.sortBy,
//       direction: this.direction,
//       search: this.searchText.trim(),
//       courseType: this.selectedCourseType,
//       status: this.selectedStatus
//     }).subscribe({
//       next: (response) => {
//         this.courses = response.content ?? [];
//         this.totalElements = response.totalElements ?? 0;
//         this.totalPages = response.totalPages ?? 0;
//
//         this.loading = false;
//         this.cdr.detectChanges();
//       },
//
//       error: (error) => {
//         console.error('Error loading courses:', error);
//
//         this.loading = false;
//         this.errorMessage =
//           error?.error?.message ||
//           'Unable to load courses.';
//       }
//     });
//   }

  onSearchChange(): void {
    this.currentPage = 0;
    this.applyFilters();
  }


  onFilterChange(): void {
    this.currentPage = 0;
    this.applyFilters();
  }


  clearFilters(): void {
    this.searchText = '';
    this.selectedCourseType = '';
    this.selectedStatus = '';
    this.currentPage = 0;

    this.applyFilters();
  }

  sort(column: string): void {
    if (this.sortBy === column) {
      this.direction =
        this.direction === 'asc'
          ? 'desc'
          : 'asc';
    } else {
      this.sortBy = column;
      this.direction = 'asc';
    }

    this.applyFilters();
  }

  addCourse(): void {
    this.router.navigate([
      '/institution/courses/create'
    ]);
  }

  viewCourse(course: Course): void {
    this.router.navigate([
      '/institution/courses/view',
      course.id
    ]);
  }

  editCourse(course: Course): void {
    this.router.navigate([
      '/institution/courses/edit',
      course.id
    ]);
  }

  deleteCourse(course: Course): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${course.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.courseService.deleteCourse(
      course.id,
      this.organizationId
    ).subscribe({
      next: () => {
        this.loadCourses();
      },

      error: (error) => {
        console.error('Error deleting course:', error);

        this.errorMessage =
          error?.error?.message ||
          'Unable to delete course.';
      }
    });
  }

  previousPage(): void {
    if (this.currentPage <= 0) {
      return;
    }

    this.currentPage--;
    this.applyFilters();
  }

  nextPage(): void {
    if (
      this.currentPage >= this.totalPages - 1
    ) {
      return;
    }

    this.currentPage++;
    this.applyFilters();
  }

  getStartRecord(): number {
    if (this.totalElements === 0) {
      return 0;
    }

    return this.currentPage * this.pageSize + 1;
  }

  getEndRecord(): number {
    return Math.min(
      (this.currentPage + 1) * this.pageSize,
      this.totalElements
    );
  }

  getCourseTypeLabel(type: string | null | undefined): string {
    if (!type) {
      return '-';
    }

    return type
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  }

  getSortIcon(column: string): string {
    if (this.sortBy !== column) {
      return '↕';
    }

    return this.direction === 'asc' ? '↑' : '↓';
  }

  private applyFilters(): void {
    const search = this.searchText
      .trim()
      .toLowerCase();

    let filteredCourses = [...this.allCourses];

    // Search by course name or code
    if (search) {
      filteredCourses = filteredCourses.filter(course =>
        course.name?.toLowerCase().includes(search) ||
        course.code?.toLowerCase().includes(search)
      );
    }

    // Filter by course type
    if (this.selectedCourseType) {
      filteredCourses = filteredCourses.filter(course =>
        course.courseType === this.selectedCourseType
      );
    }

    // Filter by status
    if (this.selectedStatus) {
      const active =
        this.selectedStatus === 'ACTIVE';

      filteredCourses = filteredCourses.filter(course =>
        course.active === active
      );
    }

    // Sort locally
    filteredCourses.sort((first, second) => {
      const firstValue =
        String(first[this.sortBy as keyof Course] ?? '')
          .toLowerCase();

      const secondValue =
        String(second[this.sortBy as keyof Course] ?? '')
          .toLowerCase();

      const result =
        firstValue.localeCompare(secondValue);

      return this.direction === 'asc'
        ? result
        : -result;
    });

    this.totalElements = filteredCourses.length;

    this.totalPages = Math.ceil(
      this.totalElements / this.pageSize
    );

    // Keep current page valid
    if (
      this.totalPages > 0 &&
      this.currentPage >= this.totalPages
    ) {
      this.currentPage = this.totalPages - 1;
    }

    if (this.totalPages === 0) {
      this.currentPage = 0;
    }

    // Apply frontend pagination
    const startIndex =
      this.currentPage * this.pageSize;

    const endIndex =
      startIndex + this.pageSize;

    this.courses = filteredCourses.slice(
      startIndex,
      endIndex
    );
  }
}
