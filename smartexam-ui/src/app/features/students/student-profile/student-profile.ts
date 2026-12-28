import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import {
  StudentProfileResponse,
  EnrollmentHistory,
  TransferHistory
} from './student-profile.model';

import { StudentProfileService } from './student-profile.service';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './student-profile.html',
  styleUrl: './student-profile.css'
})
export class StudentProfile implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly studentProfileService = inject(StudentProfileService);
  private readonly cdr = inject(ChangeDetectorRef);

  profile: StudentProfileResponse | null = null;

  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadStudentProfile();
  }

  // =========================================================
  // Load Profile
  // =========================================================

  loadStudentProfile(): void {

    const studentId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!studentId || studentId <= 0) {
      this.errorMessage = 'Invalid student ID.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.studentProfileService
      .getStudentProfile(studentId)
      .subscribe({
        next: (response) => {

          this.profile = response;
          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load student profile:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load student profile.';

          this.cdr.detectChanges();
        }
      });
  }

  // =========================================================
  // Getters
  // =========================================================

  get student() {
    return this.profile?.student ?? null;
  }

  get currentEnrollment() {
    return this.profile?.currentEnrollment ?? null;
  }

  get enrollmentHistory(): EnrollmentHistory[] {
    return this.profile?.enrollmentHistory ?? [];
  }

  get transferHistory(): TransferHistory[] {
    return this.profile?.transferHistory ?? [];
  }

  // =========================================================
  // Full Student Name
  // =========================================================

  get studentName(): string {

    if (!this.student) {
      return '';
    }

    return [
      this.student.firstName,
      this.student.lastName
    ]
      .filter(Boolean)
      .join(' ');
  }

  // =========================================================
  // Initials
  // =========================================================

  get studentInitials(): string {

    if (!this.student) {
      return 'S';
    }

    const first =
      this.student.firstName?.charAt(0) ?? '';

    const last =
      this.student.lastName?.charAt(0) ?? '';

    return `${first}${last}`.toUpperCase();
  }

  // =========================================================
  // Status
  // =========================================================

  get studentStatus(): string {

    return this.student?.active
      ? 'Active'
      : 'Inactive';
  }

  // =========================================================
  // Navigation
  // =========================================================

  goBack(): void {
    this.router.navigate([
      '/students',
      'student-profile'
    ]);
  }

  editStudent(): void {

    if (!this.student?.id) {
      return;
    }

    this.router.navigate([
      '/students',
      'student-profile',
      this.student.id,
      'edit'
    ]);
  }

  // =========================================================
  // Enrollment Status Label
  // =========================================================

  getEnrollmentStatusLabel(status: string): string {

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

  // =========================================================
  // Status CSS Class
  // =========================================================

  getEnrollmentStatusClass(status: string): string {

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
        return '';
    }
  }

  // =========================================================
  // Date Formatting
  // =========================================================

  formatDate(date?: string | null): string {

    if (!date) {
      return '-';
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    );
  }
}
