import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { MatIconModule } from '@angular/material/icon';

import { StudentAttendanceService } from '../../../services/student-attendance.service';

import {
  AttendanceStatus,
  StudentAttendance,
  StudentAttendanceSearchParams
} from '../../../models/student-attendance.model';

@Component({
  selector: 'app-student-attendance-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './student-attendance-list.html',
  styleUrl: './student-attendance-list.scss'
})
export class StudentAttendanceListComponent implements OnInit {

  private readonly attendanceService =
    inject(StudentAttendanceService);

  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  // Original records received from the API
  allRecords: StudentAttendance[] = [];

  // Records displayed on the current page
  records: StudentAttendance[] = [];

  loading = false;
  errorMessage = '';
  // Only the required filters
  searchText = '';
  statusFilter: AttendanceStatus | '' = '';

  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;

  readonly statuses: AttendanceStatus[] = [
    'PRESENT',
    'ABSENT',
    'LATE',
    'HALF_DAY',
    'LEAVE'
  ];

  ngOnInit(): void {
    this.loadAttendance();
  }

  /**
   * Load attendance records from the backend.
   * Filtering and pagination happen locally in Angular.
   */

  loadAttendance(): void {
    this.loading = true;
    this.errorMessage = '';

    this.attendanceService.getAttendance()
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: response => {
          this.allRecords = Array.isArray(response)
            ? response
            : [];

          this.page = 0;
          this.applyFilters();
        },
        error: error => {
          console.error('Attendance API failed:', error);

          this.allRecords = [];
          this.records = [];
          this.totalElements = 0;
          this.totalPages = 0;

          this.errorMessage =
            error?.error?.message ??
            'Unable to load student attendance.';
        }
      });
  }


  /**
   * Filter by student name, ID, student code,
   * admission number, and attendance status.
   */
  applyFilters(): void {
    let filtered = [...this.allRecords];

    // Search by student name or student ID
    const query = this.searchText.trim().toLowerCase();

    if (query) {
      filtered = filtered.filter(record =>
        (record.studentName ?? '')
          .toLowerCase()
          .includes(query) ||
        String(record.studentId).includes(query)
      );
    }

    // Filter by attendance status
    if (this.statusFilter) {
      filtered = filtered.filter(
        record => record.status === this.statusFilter
      );
    }

    // Update pagination
    this.totalElements = filtered.length;
    this.totalPages = Math.ceil(
      this.totalElements / this.size
    );

    if (this.totalPages === 0) {
      this.page = 0;
    } else if (this.page >= this.totalPages) {
      this.page = this.totalPages - 1;
    }

    const startIndex = this.page * this.size;

    this.records = filtered.slice(
      startIndex,
      startIndex + this.size
    );
  }

  /**
   * Called when the user types or changes status.
   * Does not call the backend.
   */
  search(): void {
    this.page = 0;
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchText = '';
    this.statusFilter = '';
    this.page = 0;

    this.applyFilters();
  }

  previousPage(): void {
    if (this.page > 0) {
      this.page--;
      this.applyFilters();
    }
  }

  nextPage(): void {
    if (this.page + 1 < this.totalPages) {
      this.page++;
      this.applyFilters();
    }
  }

  changePageSize(value: string): void {
    const newSize = Number(value);

    if (![10, 20, 50].includes(newSize)) {
      return;
    }

    this.size = newSize;
    this.page = 0;

    this.applyFilters();
  }

  addAttendance(): void {
    this.router.navigate([
      '/attendance/student-attendance/new'
    ]);
  }

  editAttendance(record: StudentAttendance): void {
    this.router.navigate([
      '/attendance/student-attendance',
      record.id,
      'edit'
    ]);
  }

  viewAttendance(record: StudentAttendance): void {
    this.router.navigate([
      '/attendance/student-attendance',
      record.id
    ]);
  }

  getStatusClass(status: AttendanceStatus): string {
    return `status-${status.toLowerCase().replace('_', '-')}`;
  }


}
