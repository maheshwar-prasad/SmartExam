import { CommonModule, DatePipe, DecimalPipe, isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatIconModule } from '@angular/material/icon';

import { StudentService } from '../students/student.service';
import { StaffService } from '../staff/directory/services/staff.service';
import { ClassRoomService } from '../academics/class-room/services/class-room.service';
import { FinanceReportsService } from '../fees/finance-reports/finance-reports.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, DatePipe, DecimalPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly studentService = inject(StudentService);
  private readonly staffService = inject(StaffService);
  private readonly classRoomService = inject(ClassRoomService);
  private readonly financeReportsService = inject(FinanceReportsService);

  loading = true;
  today = new Date();

  totalStudents: number | null = null;
  totalStaff: number | null = null;
  totalClasses: number | null = null;
  netCollections: number | null = null;

  recentStudents: Array<{
    id: number;
    name: string;
    studentCode: string;
    className: string;
    createdAt?: string;
  }> = [];

  ngOnInit(): void {
    this.loadDashboard();
  }

  private loadDashboard(): void {
    const now = new Date();
    const fromDate = this.toLocalDate(new Date(now.getFullYear(), now.getMonth(), 1));
    const toDate = this.toLocalDate(now);

    forkJoin({
      students: this.studentService.getStudents(0, 5).pipe(catchError(() => of(null))),
      staff: this.staffService.getStaffPage(0, 1).pipe(catchError(() => of(null))),
      classes: this.classRoomService.getClassRoomsPage(0, 1).pipe(catchError(() => of(null))),
      finance: this.financeReportsService.getSummary(fromDate, toDate).pipe(catchError(() => of(null)))
    }).subscribe({
      next: result => {
        if (result.students) {
          this.totalStudents = result.students.totalElements;
          this.recentStudents = (result.students.content ?? []).map(student => ({
            id: student.id,
            name: `${student.firstName ?? ''} ${student.lastName ?? ''}`.trim() || 'Student',
            studentCode: student.studentCode || student.admissionNo || '—',
            className: [student.className, student.sectionName].filter(Boolean).join(' - ') || '—',
            createdAt: student.createdAt
          }));
        }

        if (result.staff) {
          this.totalStaff = result.staff.totalElements;
        }

        if (result.classes) {
          this.totalClasses = result.classes.totalElements;
        }

        if (result.finance) {
          this.netCollections = result.finance.netCollections;
        }

        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  get formattedDate(): string {
    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }).format(this.today);
  }

  private toLocalDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  get firstName(): string {
    if (!isPlatformBrowser(this.platformId)) return 'there';
    const raw = localStorage.getItem('smartexam_user');
    if (!raw) return 'there';
    try {
      const user = JSON.parse(raw) as { firstName?: string; username?: string };
      return user.firstName?.trim() || user.username?.split('@')[0] || 'there';
    } catch {
      return 'there';
    }
  }

  formatCurrency(value: number | null): string {
    if (value === null || !Number.isFinite(value)) return '—';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  }

  trackStudent(_index: number, student: { id: number }): number {
    return student.id;
  }
}
