import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { StudentAttendanceService } from '../../../services/student-attendance.service';
import { TeacherAttendanceService } from '../../../services/teacher-attendance.service';

import { StudentAttendance } from '../../../models/student-attendance.model';
import { TeacherAttendance } from '../../../models/teacher-attendance.model';
import {
  DailyAttendanceRecord,
  DailyAttendanceSummary,
  DailyAttendanceStatus
} from '../../../models/daily-attendance.model';
import { AuthService } from '../../../../../core/auth/auth';

@Component({
  selector: 'app-daily-attendance-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './daily-attendance-list.html',
  styleUrl: './daily-attendance-list.css'
})
export class DailyAttendanceListComponent implements OnInit {

  private readonly studentAttendanceService =
    inject(StudentAttendanceService);

  private readonly staffAttendanceService =
    inject(TeacherAttendanceService);

  private readonly authService = inject(AuthService);
  private readonly cdr =
      inject(ChangeDetectorRef);

  organizationId: number | null = null;

  attendanceDate = this.getToday();

  records: DailyAttendanceRecord[] = [];
  filteredRecords: DailyAttendanceRecord[] = [];

  searchText = '';
  selectedType = 'ALL';
  selectedStatus = 'ALL';

  loading = false;
  errorMessage = '';

  summary: DailyAttendanceSummary = {
    total: 0,
    present: 0,
    absent: 0,
    onLeave: 0,
    notMarked: 0,
    halfDay: 0
  };

  ngOnInit(): void {
    const user = this.authService.getUser();

    this.organizationId = user?.organizationId ?? null;

    if (!this.organizationId) {
      this.errorMessage = 'Organization information is not available.';
      return;
    }

    this.loadAttendance();
  }

  private getToday(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  loadAttendance(): void {
    if (!this.organizationId) {
      this.errorMessage = 'Organization information is not available.';
      this.cdr.markForCheck();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    console.log('Selected attendance date:', this.attendanceDate);
    console.log('Organization ID:', this.organizationId);

    forkJoin({
      students: this.studentAttendanceService.getAttendance(),
      staff: this.staffAttendanceService.getAttendanceBetweenDates(
        this.organizationId,
        this.attendanceDate,
        this.attendanceDate
      )
    }).subscribe({
      next: ({ students, staff }) => {

        console.log('Student API response:', students);
        console.log('Staff API response:', staff);

        const selectedDate = this.attendanceDate;

        const studentRecords = students
          .filter(item =>
            item.attendanceDate?.substring(0, 10) === selectedDate
          )
          .map(item => this.mapStudentAttendance(item));

        const staffRecords = staff
          .filter(item =>
            item.attendanceDate?.substring(0, 10) === selectedDate
          )
          .map(item => this.mapStaffAttendance(item));

        this.records = [
          ...studentRecords,
          ...staffRecords
        ];

        console.log('Filtered student records:', studentRecords);
        console.log('Filtered staff records:', staffRecords);
        console.log('Final combined records:', this.records);

        this.calculateSummary();
        this.applyFilters();
        this.cdr.markForCheck();
        this.loading = false;
      },

      error: error => {
        console.error('Daily attendance API error:', error);

        this.errorMessage =
          error?.error?.message ||
          'Unable to load daily attendance. Please try again.';

        this.records = [];
        this.filteredRecords = [];
        this.calculateSummary();

        this.loading = false;
      }
    });
  }


  private mapStudentAttendance(
    item: StudentAttendance
  ): DailyAttendanceRecord {

    return {
      id: item.id,
      personId: item.studentId,
      personName: item.studentName || 'Unknown Student',
      personCode: item.admissionNo || item.studentCode || '-',
      type: 'STUDENT',
      className: item.classRoomName || '-',
      sectionName: item.sectionName || '-',
      attendanceDate: item.attendanceDate,
      status: this.normalizeStudentStatus(item.status),
      remarks: item.remarks
    };
  }

  private mapStaffAttendance(
    item: TeacherAttendance
  ): DailyAttendanceRecord {

    return {
      id: item.id,
      personId: item.employeeId,
      personName: item.employeeName || 'Unknown Employee',
      personCode: item.employeeCode || '-',
      type: 'STAFF',
      employeeType: item.employeeType,
      attendanceDate: item.attendanceDate,
      status: item.status as DailyAttendanceStatus,
      checkInTime: item.checkInTime,
      checkOutTime: item.checkOutTime,
      remarks: item.remarks
    };
  }

  private normalizeStudentStatus(
    status: string
  ): DailyAttendanceStatus {

    switch (status) {
      case 'PRESENT':
        return 'PRESENT';

      case 'ABSENT':
        return 'ABSENT';

      case 'LEAVE':
        return 'ON_LEAVE';

      case 'HALF_DAY':
        return 'HALF_DAY';

      case 'LATE':
        return 'PRESENT';

      default:
        return 'NOT_MARKED';
    }
  }

  calculateSummary(): void {
    this.summary = {
      total: this.records.length,

      present: this.records.filter(
        item => item.status === 'PRESENT'
      ).length,

      absent: this.records.filter(
        item => item.status === 'ABSENT'
      ).length,

      onLeave: this.records.filter(
        item => item.status === 'ON_LEAVE'
      ).length,

      notMarked: this.records.filter(
        item => item.status === 'NOT_MARKED'
      ).length,

      halfDay: this.records.filter(
        item => item.status === 'HALF_DAY'
      ).length
    };
  }

  applyFilters(): void {
    let result = [...this.records];

    if (this.searchText.trim()) {
      const search = this.searchText.toLowerCase().trim();

      result = result.filter(item =>
        item.personName.toLowerCase().includes(search) ||
        item.personCode.toLowerCase().includes(search)
      );
    }

    if (this.selectedType !== 'ALL') {
      result = result.filter(
        item => item.type === this.selectedType
      );
    }

    if (this.selectedStatus !== 'ALL') {
      result = result.filter(
        item => item.status === this.selectedStatus
      );
    }

    this.filteredRecords = result;
  }

  onDateChange(): void {
    this.loadAttendance();
  }

  getStatusLabel(status: DailyAttendanceStatus): string {
    return status.replace(/_/g, ' ');
  }

  getStatusClass(status: DailyAttendanceStatus): string {
    return status.toLowerCase().replace(/_/g, '-');
  }
}
