
import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth';

import { StudentAttendanceService } from '../../../services/student-attendance.service';
import { TeacherAttendanceService } from '../../../services/teacher-attendance.service';

import { StudentAttendance } from '../../../models/student-attendance.model';
import { TeacherAttendance } from '../../../models/teacher-attendance.model';

type ReportType = 'ALL' | 'STUDENT' | 'STAFF';

type ReportStatus =
  | 'ALL'
  | 'PRESENT'
  | 'ABSENT'
  | 'LATE'
  | 'HALF_DAY'
  | 'ON_LEAVE'
  | 'HOLIDAY'
  | 'WEEKLY_OFF';

interface AttendanceReportRecord {
  id: number;
  personId: number;
  personName: string;
  personCode: string;
  type: 'STUDENT' | 'STAFF';
  attendanceDate: string;
  status: string;
  className?: string;
  sectionName?: string;
  employeeType?: string;
  checkInTime?: string;
  checkOutTime?: string;
  remarks?: string;
}

@Component({
  selector: 'app-attendance-reports-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance-reports-list.html',
  styleUrl: './attendance-reports-list.css'
})
export class AttendanceReportsListComponent implements OnInit {

  private readonly studentAttendanceService =
    inject(StudentAttendanceService);

  private readonly teacherAttendanceService =
    inject(TeacherAttendanceService);

  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);

  organizationId: number | null = null;

  fromDate = '';
  toDate = '';

  selectedType: ReportType = 'ALL';
  selectedStatus: ReportStatus = 'ALL';
  searchText = '';

  records: AttendanceReportRecord[] = [];

  loading = false;
  errorMessage = '';
  successMessage = '';
  pageSize = 5;
  currentPage = 1;

  get totalPages(): number {
    return Math.ceil(this.filteredRecords.length / this.pageSize);
  }

  get paginatedRecords(): AttendanceReportRecord[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredRecords.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get startRecord(): number {
    return this.filteredRecords.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredRecords.length
    );
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
  }
  ngOnInit(): void {
    const user = this.authService.getUser();

    if (!user?.organizationId) {
      this.errorMessage =
        'Organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = Number(user.organizationId);

    this.setDefaultDates();
    this.loadReport();
  }

  private setDefaultDates(): void {
    const today = new Date();

    this.toDate = this.formatDate(today);

    const firstDay = new Date(
      today.getFullYear(),
      today.getMonth(),
      1
    );

    this.fromDate = this.formatDate(firstDay);
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }


  loadReport(): void {
    if (!this.organizationId) {
      this.errorMessage = 'Organization ID is missing.';
      return;
    }

    if (!this.fromDate || !this.toDate) {
      this.errorMessage = 'Please select both dates.';
      return;
    }

    if (this.fromDate > this.toDate) {
      this.errorMessage = 'From Date cannot be later than To Date.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    forkJoin({
      students: this.studentAttendanceService.getAttendance(),
      staff: this.teacherAttendanceService.getAttendanceBetweenDates(
        this.organizationId,
        this.fromDate,
        this.toDate
      )
    }).subscribe({
      next: (result) => {

        console.log('Student API response:', result.students);
        console.log('Staff API response:', result.staff);

        const studentRecords: AttendanceReportRecord[] =
          (result.students || [])
            .filter(record => {
              const date = this.normalizeDate(record.attendanceDate);
              return date >= this.fromDate && date <= this.toDate;
            })
            .map(record => this.mapStudentRecord(record));
        this.cdr.detectChanges();
        const staffRecords: AttendanceReportRecord[] =
          (result.staff || [])
            .filter(record => {
              const date = this.normalizeDate(record.attendanceDate);
              return date >= this.fromDate && date <= this.toDate;
            })
            .map(record => this.mapStaffRecord(record));
      this.cdr.detectChanges();
        this.records = [...studentRecords, ...staffRecords]
          .sort((a, b) =>
            b.attendanceDate.localeCompare(a.attendanceDate)
          );

        console.log('Combined attendance records:', this.records);

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Attendance report error:', error);

        this.records = [];
        this.errorMessage =
          error?.error?.message ||
          'Unable to load attendance reports. Please try again.';

        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private normalizeDate(value: string | undefined): string {
    if (!value) {
      return '';
    }

    return value.substring(0, 10);
  }

  private normalizeStatus(status: string): string {
    const normalized = String(status || '').toUpperCase().trim();

    return normalized === 'LEAVE' ? 'ON_LEAVE' : normalized;
  }


  private mapStudentRecord(
    record: StudentAttendance
  ): AttendanceReportRecord {

    return {
      id: record.id,
      personId: record.studentId,
      personName: record.studentName || 'Unknown Student',
      personCode:
        record.studentCode ||
        record.admissionNo ||
        String(record.studentId),
      type: 'STUDENT',
      attendanceDate: record.attendanceDate.substring(0, 10),
      status: record.status,
      className: record.classRoomName || record.classRoomCode,
      sectionName: record.sectionName || record.sectionCode,
      remarks: record.remarks
    };
  }

  private mapStaffRecord(
    record: TeacherAttendance
  ): AttendanceReportRecord {

    return {
      id: record.id,
      personId: record.employeeId,
      personName: record.employeeName || 'Unknown Employee',
      personCode: record.employeeCode,
      type: 'STAFF',
      attendanceDate: record.attendanceDate.substring(0, 10),
      status: record.status,
      employeeType: record.employeeType,
      checkInTime: record.checkInTime,
      checkOutTime: record.checkOutTime,
      remarks: record.remarks
    };
  }

  get filteredRecords(): AttendanceReportRecord[] {

    const search = this.searchText.trim().toLowerCase();

    return this.records.filter(record => {

      const matchesType =
        this.selectedType === 'ALL' ||
        record.type === this.selectedType;

      const matchesStatus =
        this.selectedStatus === 'ALL' ||
        record.status === this.selectedStatus;

      const matchesSearch =
        !search ||
        record.personName.toLowerCase().includes(search) ||
        record.personCode.toLowerCase().includes(search) ||
        (record.className || '').toLowerCase().includes(search) ||
        (record.sectionName || '').toLowerCase().includes(search);
        //this.cdr.detectChanges();
      return matchesType && matchesStatus && matchesSearch;
    });
  }

  get totalRecords(): number {
    return this.filteredRecords.length;
  }

  get presentCount(): number {
    return this.filteredRecords.filter(
      record => record.status === 'PRESENT'
    ).length;
  }

  get absentCount(): number {
    return this.filteredRecords.filter(
      record => record.status === 'ABSENT'
    ).length;
  }

  get lateCount(): number {
    return this.filteredRecords.filter(
      record => record.status === 'LATE'
    ).length;
  }

  get halfDayCount(): number {
    return this.filteredRecords.filter(
      record => record.status === 'HALF_DAY'
    ).length;
  }

  get onLeaveCount(): number {
    return this.filteredRecords.filter(
      record => record.status === 'LEAVE' ||
                record.status === 'ON_LEAVE'
    ).length;
  }

  get holidayCount(): number {
    return this.filteredRecords.filter(
      record => record.status === 'HOLIDAY'
    ).length;
  }

  get weeklyOffCount(): number {
    return this.filteredRecords.filter(
      record => record.status === 'WEEKLY_OFF'
    ).length;
  }

  get attendancePercentage(): number {
    if (this.totalRecords === 0) {
      return 0;
    }

    const attended =
      this.presentCount +
      this.lateCount +
      this.halfDayCount;

    return Math.round((attended / this.totalRecords) * 100);
  }

  get studentCount(): number {
    return this.filteredRecords.filter(
      record => record.type === 'STUDENT'
    ).length;
  }

  get staffCount(): number {
    return this.filteredRecords.filter(
      record => record.type === 'STAFF'
    ).length;
  }

  onFilterChange(): void {
    //this.cdr.detectChanges();
    // Filtered records and summary values update automatically.
  }

  resetFilters(): void {
    this.selectedType = 'ALL';
    this.selectedStatus = 'ALL';
    this.searchText = '';
    this.setDefaultDates();
    //this.cdr.detectChanges();
    this.loadReport();
  }

  getStatusClass(status: string): string {
    return 'status-' + status.toLowerCase().replace('_', '-');
  }

  trackById(
    index: number,
    record: AttendanceReportRecord
  ): string {
    return `${record.type}-${record.id}`;
  }
}
