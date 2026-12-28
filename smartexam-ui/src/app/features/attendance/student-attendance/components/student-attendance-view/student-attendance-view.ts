import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { MatIconModule } from '@angular/material/icon';

import { StudentAttendanceService } from '../../../services/student-attendance.service';
import {
  AttendanceStatus,
  StudentAttendance
} from '../../../models/student-attendance.model';

@Component({
  selector: 'app-student-attendance-view',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './student-attendance-view.html',
  styleUrl: './student-attendance-view.scss'
})
export class StudentAttendanceViewComponent implements OnInit {

  private readonly attendanceService =
    inject(StudentAttendanceService);

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

   private readonly cdr = inject(ChangeDetectorRef);

  attendance: StudentAttendance | null = null;
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.errorMessage = 'Invalid attendance record ID.';
      return;
    }

    this.loadAttendance(id);
  }

  private loadAttendance(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.attendanceService.getById(id).subscribe({
      next: response => {
        this.attendance = response;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        console.error('Failed to load attendance:', error);

        this.errorMessage =
          error?.error?.message ??
          'Unable to load attendance details.';
        this.cdr.detectChanges();
        this.loading = false;
      }
    });
  }

  getStatusClass(status: AttendanceStatus): string {
    return `status-${status.toLowerCase().replace('_', '-')}`;
  }

  editAttendance(): void {
    if (this.attendance) {
      this.router.navigate([
        '/attendance/students',
        this.attendance.id,
        'edit'
      ]);
    }
  }

  goBack(): void {
    this.location.back();
  }
}
