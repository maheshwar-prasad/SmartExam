import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { StudentAttendanceService } from '../../../services/student-attendance.service';
import { TeacherAttendanceService } from '../../../services/teacher-attendance.service';
import { AuthService } from '../../../../../core/auth/auth';

import { StudentAttendance } from '../../../models/student-attendance.model';
import { TeacherAttendance } from '../../../models/teacher-attendance.model';

import {
  AttendanceRegisterRecord,
  AttendanceRegisterStatus,
  AttendanceRegisterSummary
} from '../../../models/attendance-register.model';

@Component({
  selector: 'app-attendance-register-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance-register-list.html',
  styleUrl: './attendance-register-list.css'
})
export class AttendanceRegisterListComponent implements OnInit {

  private readonly studentService = inject(StudentAttendanceService);
  private readonly staffService = inject(TeacherAttendanceService);
  private readonly authService = inject(AuthService);

  organizationId: number | null = null;

  fromDate = '';
  toDate = '';

  records: AttendanceRegisterRecord[] = [];
  filteredRecords: AttendanceRegisterRecord[] = [];

  searchText = '';
  selectedType = 'ALL';
  selectedStatus = 'ALL';
  selectedEmployeeType = 'ALL';

  loading = false;
  errorMessage = '';

  summary: AttendanceRegisterSummary = {
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
    halfDay: 0,
    onLeave: 0
  };
page = 0;
pageSize = 5;
totalPages = 0;

  get paginatedRecords(): AttendanceRegisterRecord[] {
    const start = this.page * this.pageSize;
    return this.filteredRecords.slice(start, start + this.pageSize);
  }

  get pages(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index
    );
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(
      this.filteredRecords.length / this.pageSize
    );

    if (this.totalPages === 0) {
      this.page = 0;
    } else if (this.page >= this.totalPages) {
      this.page = this.totalPages - 1;
    }
  }

  changePage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.page = page;
    }
  }

  changePageSize(size: number): void {
    this.pageSize = size;
    this.page = 0;
    this.updatePagination();
  }
  ngOnInit(): void {
    const user = this.authService.getUser();

    this.organizationId = user?.organizationId ?? null;

    const today = this.getToday();

    this.toDate = today;
    this.fromDate = `${today.substring(0, 4)}-${today.substring(5, 7)}-01`;

    if (!this.organizationId) {
      this.errorMessage = 'Organization information is unavailable.';
      return;
    }

    this.loadRegister();
  }

  private getToday(): string {
    const date = new Date();

    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')
    ].join('-');
  }

  loadRegister(): void {
    if (!this.organizationId || !this.fromDate || !this.toDate) {
      return;
    }

    if (this.fromDate > this.toDate) {
      this.errorMessage = 'From Date cannot be after To Date.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      students: this.studentService.getAttendance(),
      staff: this.staffService.getAttendanceBetweenDates(
        this.organizationId,
        this.fromDate,
        this.toDate
      )
    }).subscribe({
      next: ({ students, staff }) => {

        const studentRecords = students
          .filter(item =>
            item.attendanceDate >= this.fromDate &&
            item.attendanceDate <= this.toDate
          )
          .map(item => this.mapStudent(item));

        const staffRecords = staff.map(item =>
          this.mapStaff(item)
        );

        this.records = [...studentRecords, ...staffRecords]
          .sort((a, b) =>
            b.attendanceDate.localeCompare(a.attendanceDate)
          );

        this.calculateSummary();
        this.applyFilters();

        this.loading = false;
      },

      error: error => {
        console.error('Attendance register error:', error);

        this.errorMessage =
          'Unable to load attendance register. Please try again.';

        this.records = [];
        this.filteredRecords = [];
        this.calculateSummary();

        this.loading = false;
      }
    });
  }

  private mapStudent(
    item: StudentAttendance
  ): AttendanceRegisterRecord {

    return {
      id: item.id,
      personId: item.studentId,
      personName: item.studentName || 'Unknown Student',
      personCode: item.admissionNo || item.studentCode || '-',
      type: 'STUDENT',
      attendanceDate: item.attendanceDate,
      status: this.normalizeStudentStatus(item.status),
      className: item.classRoomName || '-',
      sectionName: item.sectionName || '-',
      remarks: item.remarks
    };
  }

  private mapStaff(
    item: TeacherAttendance
  ): AttendanceRegisterRecord {

    return {
      id: item.id,
      personId: item.employeeId,
      personName: item.employeeName || 'Unknown Employee',
      personCode: item.employeeCode || '-',
      type: 'STAFF',
      attendanceDate: item.attendanceDate,
      status: item.status as AttendanceRegisterStatus,
      employeeType: item.employeeType,
      checkInTime: item.checkInTime,
      checkOutTime: item.checkOutTime,
      remarks: item.remarks
    };
  }

  private normalizeStudentStatus(
    status: string
  ): AttendanceRegisterStatus {

    switch (status) {
      case 'PRESENT':
        return 'PRESENT';
      case 'ABSENT':
        return 'ABSENT';
      case 'LATE':
        return 'LATE';
      case 'HALF_DAY':
        return 'HALF_DAY';
      case 'LEAVE':
        return 'ON_LEAVE';
      default:
        return 'PRESENT';
    }
  }

  calculateSummary(): void {
    this.summary = {
      total: this.records.length,
      present: this.records.filter(r => r.status === 'PRESENT').length,
      absent: this.records.filter(r => r.status === 'ABSENT').length,
      late: this.records.filter(r => r.status === 'LATE').length,
      halfDay: this.records.filter(r => r.status === 'HALF_DAY').length,
      onLeave: this.records.filter(r => r.status === 'ON_LEAVE').length
    };
  }

  applyFilters(): void {
    let result = [...this.records];

    if (this.searchText.trim()) {
      const search = this.searchText.toLowerCase().trim();

      result = result.filter(r =>
        r.personName.toLowerCase().includes(search) ||
        r.personCode.toLowerCase().includes(search)
      );
    }

    if (this.selectedType !== 'ALL') {
      result = result.filter(r => r.type === this.selectedType);
    }

    if (this.selectedStatus !== 'ALL') {
      result = result.filter(r => r.status === this.selectedStatus);
    }

    if (this.selectedEmployeeType !== 'ALL') {
      result = result.filter(r =>
        r.type === 'STAFF' &&
        r.employeeType === this.selectedEmployeeType
      );
    }

    this.filteredRecords = result;
    this.page = 0;
    this.updatePagination();
  }

  onDateFilterChange(): void {
    this.loadRegister();
  }

  getStatusClass(status: AttendanceRegisterStatus): string {
    return status.toLowerCase().replace(/_/g, '-');
  }

  getStatusLabel(status: AttendanceRegisterStatus): string {
    return status.replace(/_/g, ' ');
  }
}
