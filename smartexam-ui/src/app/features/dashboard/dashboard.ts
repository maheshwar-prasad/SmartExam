import { CommonModule, DatePipe, DecimalPipe, isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatIconModule } from '@angular/material/icon';

import { StudentService } from '../students/student.service';
import { StaffService } from '../staff/directory/services/staff.service';
import { ClassRoomService } from '../academics/class-room/services/class-room.service';
import { FinanceReportsService } from '../fees/finance-reports/finance-reports.service';
import { StudentAttendanceService } from '../attendance/services/student-attendance.service';
import { LibraryService } from '../library/library.service';
import { TransportService } from '../transport/transport.service';

interface DashboardModule {
  title: string;
  description: string;
  icon: string;
  route: string;
  theme: string;
  primaryValue: number | null;
  primaryLabel: string;
  secondaryValue: number | null;
  secondaryLabel: string;
}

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
  private readonly attendanceService = inject(StudentAttendanceService);
  private readonly libraryService = inject(LibraryService);
  private readonly transportService = inject(TransportService);
  private readonly cdr = inject(ChangeDetectorRef);

  loading = true;
  today = new Date();
  totalStudents: number | null = null;
  totalStaff: number | null = null;
  totalClasses: number | null = null;
  netCollections: number | null = null;
  attendanceRecords: number | null = null;
  totalBooks: number | null = null;
  transportRoutes: number | null = null;

  modules: DashboardModule[] = [
    { title: 'Student Management', description: 'Admissions, profiles and enrollment', icon: 'school', route: '/students', theme: 'purple', primaryValue: null, primaryLabel: 'Students', secondaryValue: null, secondaryLabel: 'Classes' },
    { title: 'Staff Management', description: 'Staff directory and teacher records', icon: 'groups', route: '/staff/directory', theme: 'green', primaryValue: null, primaryLabel: 'Staff', secondaryValue: null, secondaryLabel: 'Teachers' },
    { title: 'Academic Management', description: 'Classes, subjects and academic sessions', icon: 'auto_stories', route: '/academics/classes', theme: 'blue', primaryValue: null, primaryLabel: 'Classes', secondaryValue: null, secondaryLabel: 'Staff' },
    { title: 'Attendance Management', description: 'Student and staff attendance records', icon: 'fact_check', route: '/attendance/student-attendance', theme: 'orange', primaryValue: null, primaryLabel: 'Records', secondaryValue: null, secondaryLabel: 'Students' },
    { title: 'Fees Management', description: 'Fee collection and finance operations', icon: 'payments', route: '/fees/collect', theme: 'pink', primaryValue: null, primaryLabel: 'Net collection', secondaryValue: null, secondaryLabel: 'This month' },
    { title: 'Library Management', description: 'Books, issue, returns and reservations', icon: 'menu_book', route: '/library', theme: 'cyan', primaryValue: null, primaryLabel: 'Books', secondaryValue: null, secondaryLabel: 'Copies' },
    { title: 'Transport Management', description: 'Vehicles, routes and student transport', icon: 'directions_bus', route: '/transport', theme: 'gold', primaryValue: null, primaryLabel: 'Routes', secondaryValue: null, secondaryLabel: 'Vehicles' }
  ];

  recentStudents: Array<{ id: number; name: string; studentCode: string; className: string; createdAt?: string }> = [];

  ngOnInit(): void { this.loadDashboard(); }

  private loadDashboard(): void {
    const now = new Date();
    const fromDate = this.toLocalDate(new Date(now.getFullYear(), now.getMonth(), 1));
    const toDate = this.toLocalDate(now);

    forkJoin({
      students: this.studentService.getStudents(0, 5).pipe(catchError(() => of(null))),
      staff: this.staffService.getStaffPage(0, 1).pipe(catchError(() => of(null))),
      classes: this.classRoomService.getClassRoomsPage(0, 1).pipe(catchError(() => of(null))),
      finance: this.financeReportsService.getSummary(fromDate, toDate).pipe(catchError(() => of(null))),
      attendance: this.attendanceService.getAttendance().pipe(catchError(() => of(null))),
      library: this.libraryService.report().pipe(catchError(() => of(null))),
      transport: this.transportService.report().pipe(catchError(() => of(null)))
    }).subscribe(result => {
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
      if (result.staff) this.totalStaff = result.staff.totalElements;
      if (result.classes) this.totalClasses = result.classes.totalElements;
      if (result.finance) this.netCollections = result.finance.netCollections;
      if (result.attendance) this.attendanceRecords = result.attendance.length;
      if (result.library) this.totalBooks = result.library.totalBooks;
      if (result.transport) this.transportRoutes = result.transport.routes;

      this.modules = this.modules.map(module => {
        switch (module.title) {
          case 'Student Management': return { ...module, primaryValue: this.totalStudents, secondaryValue: this.totalClasses };
          case 'Staff Management': return { ...module, primaryValue: this.totalStaff };
          case 'Academic Management': return { ...module, primaryValue: this.totalClasses, secondaryValue: this.totalStaff };
          case 'Attendance Management': return { ...module, primaryValue: this.attendanceRecords, secondaryValue: this.totalStudents };
          case 'Fees Management': return { ...module, primaryValue: this.netCollections };
          case 'Library Management': return { ...module, primaryValue: this.totalBooks, secondaryValue: result.library?.totalCopies ?? null };
          case 'Transport Management': return { ...module, primaryValue: this.transportRoutes, secondaryValue: result.transport?.vehicles ?? null };
          default: return module;
        }
      });
      this.loading = false;
      this.cdr.markForCheck();
    });
  }

  get formattedDate(): string {
    return new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(this.today);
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
    } catch { return 'there'; }
  }

  formatCurrency(value: number | null): string {
    if (value === null || !Number.isFinite(value)) return '—';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  }

  displayModuleValue(module: DashboardModule, value: number | null): string {
    if (value === null || !Number.isFinite(value)) return '—';
    return module.title === 'Fees Management' ? this.formatCurrency(value) : new Intl.NumberFormat('en-IN').format(value);
  }

  trackStudent(_index: number, student: { id: number }): number { return student.id; }
  trackModule(_index: number, module: DashboardModule): string { return module.title; }
}
