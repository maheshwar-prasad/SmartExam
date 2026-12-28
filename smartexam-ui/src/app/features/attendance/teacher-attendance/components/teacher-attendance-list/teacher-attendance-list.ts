
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  forkJoin,
  of
} from 'rxjs';

import {
  catchError,
  finalize
} from 'rxjs/operators';

import { MatIconModule } from '@angular/material/icon';

import { TeacherAttendanceService } from '../../../services/teacher-attendance.service';

import {
  Employee,
  TeacherAttendance,
  EmployeeAttendanceStatus,
  TeacherAttendanceRequest
} from '../../../models/teacher-attendance.model';

import { AuthService } from '../../../../../core/auth/auth';


interface StaffAttendanceRow extends Employee {
  attendance?: TeacherAttendance;
  draftStatus: EmployeeAttendanceStatus;
  saving: boolean;
}


@Component({
  selector: 'app-teacher-attendance-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './teacher-attendance-list.html',
  styleUrl: './teacher-attendance-list.css'
})
export class TeacherAttendanceListComponent implements OnInit {

  private readonly attendanceService =
    inject(TeacherAttendanceService);

  private readonly router = inject(Router);

  private readonly authService =
    inject(AuthService);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // ================================
  // ORGANIZATION
  // ================================

  organizationId = Number(
    localStorage.getItem('organizationId') ?? 0
  );


  // ================================
  // ATTENDANCE DATA
  // ================================

  attendanceDate = this.getToday();

  staffRecords: StaffAttendanceRow[] = [];

  filteredRecords: StaffAttendanceRow[] = [];


  // ================================
  // FILTERS
  // ================================

  searchKeyword = '';

  selectedStatus = '';


  // ================================
  // UI STATES
  // ================================

  loading = false;

  bulkSaving = false;

  errorMessage = '';

  successMessage = '';


  // ================================
  // STAFF SELECTION
  // ================================

  selectedEmployeeIds = new Set<number>();

  selectedStaffForDetails: StaffAttendanceRow | null = null;
  showWorkingHoursModal = false;

  schoolStartTime = '09:00';
  lateGraceMinutes = 10;


  // ================================
  // ATTENDANCE STATUSES
  // ================================

  readonly statuses: EmployeeAttendanceStatus[] = [
    'PRESENT',
    'ABSENT',
    'HALF_DAY',
    'ON_LEAVE',
    'HOLIDAY',
    'WEEKLY_OFF'
  ];


  // ================================
  // INITIALIZATION
  // ================================

  ngOnInit(): void {

    const user = this.authService.getUser();

    this.organizationId = Number(
      user?.organizationId ?? 0
    );

    console.log('Logged-in user:', user);

    console.log(
      'Organization ID:',
      this.organizationId
    );

    if (!this.organizationId) {

      this.errorMessage =
        'Organization information is missing. Please log in again.';

      this.cdr.markForCheck();

      return;
    }

    this.loadAttendance();
  }


  // ================================
  // LOAD STAFF AND ATTENDANCE
  // ================================

  loadAttendance(): void {

    if (!this.organizationId) {

      this.errorMessage =
        'Organization ID is missing. Please check your login context.';

      this.cdr.markForCheck();

      return;
    }

    // Clear previous selections when reloading.
    this.clearSelection();

    this.loading = true;

    this.errorMessage = '';

    this.successMessage = '';

    this.cdr.markForCheck();


    forkJoin({

      employees: this.attendanceService.getEmployees(
        this.organizationId,
        0,
        100
      ),

      attendance: this.attendanceService.getAttendanceBetweenDates(
        this.organizationId,
        this.attendanceDate,
        this.attendanceDate
      )

    })
      .pipe(

        finalize(() => {

          this.loading = false;

          this.cdr.markForCheck();

        })

      )
      .subscribe({

        next: result => {

          const attendanceMap =
            new Map<number, TeacherAttendance>();

          (result.attendance ?? []).forEach(record => {

            attendanceMap.set(
              record.employeeId,
              record
            );

          });


          this.staffRecords =
            (result.employees.content ?? [])

              .filter(employee =>
                employee.active &&
                employee.organizationId === this.organizationId
              )

              .map(employee => {

                const attendance =
                  attendanceMap.get(employee.id);

                return {

                  ...employee,

                  attendance,

                  draftStatus:
                    attendance?.status ?? 'PRESENT',

                  saving: false

                };

              });


          this.applyFilters();

          this.cdr.markForCheck();


          console.log(
            'Employees loaded:',
            result.employees.content
          );

          console.log(
            'Attendance loaded:',
            result.attendance
          );

          console.log(
            'Staff records:',
            this.staffRecords
          );

        },


        error: error => {

          console.error(
            'Unable to load staff attendance:',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Unable to load employees or attendance records.';

          this.cdr.markForCheck();

        }

      });

  }


  // ================================
  // SEARCH AND FILTER
  // ================================

  applyFilters(): void {

    const keyword =
      this.searchKeyword.trim().toLowerCase();


    this.filteredRecords =
      this.staffRecords.filter(record => {

        const matchesKeyword =

          !keyword ||

          record.fullName?.toLowerCase().includes(keyword) ||

          record.employeeCode?.toLowerCase().includes(keyword) ||

          record.employeeType?.toLowerCase().includes(keyword) ||

          String(record.id).includes(keyword);


        const currentStatus =
          record.attendance?.status ?? 'NOT_MARKED';


        const matchesStatus =
          !this.selectedStatus ||
          currentStatus === this.selectedStatus;


        return matchesKeyword && matchesStatus;

      });


    this.cdr.markForCheck();

  }


  // ================================
  // DATE CHANGE
  // ================================

  onDateChange(): void {

    this.clearSelection();

    this.loadAttendance();

  }


  // ================================
  // SEARCH CHANGE
  // ================================

  onSearchChange(): void {

    this.applyFilters();

  }


  // ================================
  // STATUS FILTER CHANGE
  // ================================

  onStatusChange(): void {

    this.applyFilters();

  }


  // ================================
  // INDIVIDUAL ATTENDANCE SAVE
  // ================================

  saveAttendance(record: StaffAttendanceRow): void {

    if (record.saving || this.bulkSaving) {
      return;
    }

    record.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request: TeacherAttendanceRequest = {
      employeeId: record.id,
      organizationId: this.organizationId,
      attendanceDate: this.attendanceDate,
      status: record.draftStatus,
      // Marking attendance must not automatically punch in.
      checkInTime: record.attendance?.checkInTime,
      checkOutTime: record.attendance?.checkOutTime,
      remarks: record.attendance?.remarks ?? ''
    };

    const saveRequest = record.attendance
      ? this.attendanceService.updateAttendance(
          record.attendance.id,
          request
        )
      : this.attendanceService.markAttendance(request);

    saveRequest
      .pipe(
        finalize(() => {
          record.saving = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (response: TeacherAttendance) => {
          record.attendance = response;
          record.draftStatus = response.status;
          this.successMessage =
            `Attendance saved for ${record.fullName}.`;
          this.applyFilters();
        },
        error: (error: any) => {
          console.error('Unable to save attendance:', error);
          this.errorMessage =
            error?.error?.message ??
            `Unable to save attendance for ${record.fullName}.`;
        }
      });
  }


  // ================================
  // ATTENDANCE STATUS LABEL
  // ================================

  getStatusLabel(record: StaffAttendanceRow): string {

    return record.attendance?.status

      ? record.attendance.status.replace('_', ' ')

      : 'NOT MARKED';

  }


  // ================================
  // ATTENDANCE STATUS CSS CLASS
  // ================================

  getStatusClass(status: string): string {

    return status.toLowerCase().replace('_', '-');

  }


  // ================================
  // VIEW ATTENDANCE
  // ================================

  viewAttendance(id: number): void {

    this.router.navigate([
      '/attendance/teacher-attendance',
      id
    ]);

  }


  // ================================
  // EDIT ATTENDANCE
  // ================================

  editAttendance(id: number): void {

    this.router.navigate([
      '/attendance/teacher-attendance',
      id,
      'edit'
    ]);

  }


  // ================================
  // TODAY DATE
  // ================================

  private getToday(): string {

    const now = new Date();

    const offset = now.getTimezoneOffset();

    return new Date(
      now.getTime() - offset * 60000
    )
      .toISOString()
      .slice(0, 10);

  }


  // ================================
  // CURRENT TIME
  // ================================

  private getCurrentTime(): string {

    const now = new Date();

    return [

      String(now.getHours()).padStart(2, '0'),

      String(now.getMinutes()).padStart(2, '0'),

      String(now.getSeconds()).padStart(2, '0')

    ].join(':');

  }


  // ================================
  // ATTENDANCE SUMMARY
  // ================================

  get totalStaff(): number {

    return this.staffRecords.length;

  }


  get presentCount(): number {

    return this.staffRecords.filter(

      record =>
        record.attendance?.status === 'PRESENT'

    ).length;

  }


  get absentCount(): number {

    return this.staffRecords.filter(

      record =>
        record.attendance?.status === 'ABSENT'

    ).length;

  }


  get onLeaveCount(): number {

    return this.staffRecords.filter(

      record =>
        record.attendance?.status === 'ON_LEAVE'

    ).length;

  }


  get notMarkedCount(): number {

    return this.staffRecords.filter(

      record => !record.attendance

    ).length;

  }


  get markedCount(): number {

    return this.totalStaff - this.notMarkedCount;

  }


  get attendancePercentage(): number {

    if (this.markedCount === 0) {
      return 0;
    }

    return Math.round(

      (this.presentCount / this.markedCount) * 100

    );

  }


  // ================================
  // BULK ATTENDANCE
  // ================================

  bulkMarkAttendance(
    status: EmployeeAttendanceStatus
  ): void {

    if (this.bulkSaving) {
      return;
    }


    // Only selected employees are processed.
    const selectedRecords =
      this.staffRecords.filter(record =>
        this.selectedEmployeeIds.has(record.id)
      );


    if (!selectedRecords.length) {

      this.errorMessage =
        'Please select at least one staff member.';

      return;

    }


    const confirmed = window.confirm(

      `Apply ${status.replace('_', ' ')} attendance to ` +

      `${selectedRecords.length} selected staff members?`

    );


    if (!confirmed) {
      return;
    }


    this.bulkSaving = true;

    this.errorMessage = '';

    this.successMessage = '';


    // Prevent duplicate bulk actions while saving.
    const requests = selectedRecords.map(record => {

      const request: TeacherAttendanceRequest = {

        employeeId: record.id,

        organizationId: this.organizationId,

        attendanceDate: this.attendanceDate,

        status,

        // Bulk marking must not automatically punch in.
        checkInTime: record.attendance?.checkInTime,

        checkOutTime:
          record.attendance?.checkOutTime,

        remarks:
          record.attendance?.remarks ?? ''

      };


      const saveRequest = record.attendance

        ? this.attendanceService.updateAttendance(
            record.attendance.id,
            request
          )

        : this.attendanceService.markAttendance(request);


      return saveRequest.pipe(

        catchError(error =>

          of({

            failed: true as const,

            employeeId: record.id,

            error

          })

        )

      );

    });


    forkJoin(requests)

      .pipe(

        finalize(() => {

          this.bulkSaving = false;

          this.cdr.markForCheck();

        })

      )

      .subscribe({

        next: results => {

          let successCount = 0;

          let failureCount = 0;


          results.forEach((result, index) => {

            // IMPORTANT:
            // Use selectedRecords[index], not staffRecords[index].
            const record = selectedRecords[index];


            if ('failed' in result) {

              failureCount++;

              console.error(
                `Attendance failed for employee ${record.id}:`,
                result.error
              );

              return;

            }


            record.attendance = result;

            record.draftStatus = result.status;

            successCount++;

          });


          // Clear selection only after all requests complete.
          this.clearSelection();


          this.applyFilters();


          if (successCount > 0) {

            this.successMessage =
              `${successCount} staff attendance records saved successfully.`;

          }


          if (failureCount > 0) {

            this.errorMessage =
              `${failureCount} attendance records could not be saved.`;

          }


          this.cdr.markForCheck();

        },


        error: error => {

          console.error(
            'Bulk attendance failed:',
            error
          );

          this.errorMessage =
            'Unable to complete bulk attendance operation.';

        }

      });

  }


  // ================================
  // INDIVIDUAL STAFF SELECTION
  // ================================

  toggleEmployeeSelection(
    employeeId: number,
    checked: boolean
  ): void {

    if (this.bulkSaving) {
      return;
    }

    if (checked) {

      this.selectedEmployeeIds.add(employeeId);

    } else {

      this.selectedEmployeeIds.delete(employeeId);

    }

    this.cdr.markForCheck();

  }


  // ================================
  // SELECT ALL FILTERED STAFF
  // ================================

  toggleSelectAll(checked: boolean): void {

    if (this.bulkSaving) {
      return;
    }

    this.filteredRecords.forEach(record => {

      if (checked) {

        this.selectedEmployeeIds.add(record.id);

      } else {

        this.selectedEmployeeIds.delete(record.id);

      }

    });

    this.cdr.markForCheck();

  }


  // ================================
  // CHECK EMPLOYEE SELECTION
  // ================================

  isEmployeeSelected(employeeId: number): boolean {

    return this.selectedEmployeeIds.has(employeeId);

  }


  // ================================
  // ALL FILTERED EMPLOYEES SELECTED
  // ================================

  get allFilteredSelected(): boolean {

    return this.filteredRecords.length > 0 &&

      this.filteredRecords.every(record =>

        this.selectedEmployeeIds.has(record.id)

      );

  }


  // ================================
  // SOME FILTERED EMPLOYEES SELECTED
  // ================================

  get someFilteredSelected(): boolean {

    return this.filteredRecords.some(record =>

      this.selectedEmployeeIds.has(record.id)

    );

  }


  // ================================
  // SELECTED EMPLOYEE COUNT
  // ================================

  get selectedCount(): number {

    return this.selectedEmployeeIds.size;

  }


  // ================================
  // CLEAR SELECTION
  // ================================

  clearSelection(): void {

    this.selectedEmployeeIds.clear();

    this.cdr.markForCheck();

  }


// ===================================
// STAFF CHECK-IN
// ===================================

checkInStaff(record: StaffAttendanceRow): void {

  if (this.bulkSaving || record.saving) {
    return;
  }

  if (!record.attendance?.id) {
    this.errorMessage =
      `Please mark attendance for ${record.fullName} first.`;
    return;
  }

  if (record.attendance.status !== 'PRESENT') {
    this.errorMessage =
      'Only staff marked PRESENT can check in.';
    return;
  }

  if (record.attendance.checkInTime) {
    this.errorMessage =
      `${record.fullName} has already checked in.`;
    return;
  }

  record.saving = true;
  this.errorMessage = '';
  this.successMessage = '';

  const checkInTime = this.getCurrentTime();

  this.attendanceService.checkIn(
    record.id,
    this.organizationId,
    this.attendanceDate,
    checkInTime
  )
  .pipe(
    finalize(() => {
      record.saving = false;
      this.cdr.markForCheck();
    })
  )
  .subscribe({
    next: (response: TeacherAttendance) => {
      record.attendance = response;
      record.draftStatus = response.status;

      this.successMessage =
        `${record.fullName} checked in successfully.`;

      this.cdr.markForCheck();
    },
    error: (error: any) => {
      this.errorMessage =
        error?.error?.message ??
        `Unable to check in ${record.fullName}.`;

      this.cdr.markForCheck();
    }
  });
}


// ===================================
// STAFF CHECK-OUT
// ===================================

checkOutStaff(record: StaffAttendanceRow): void {

  if (this.bulkSaving || record.saving) {
    return;
  }

  if (!record.attendance?.checkInTime) {
    this.errorMessage =
      `Please check in ${record.fullName} first.`;
    return;
  }

  if (record.attendance.checkOutTime) {
    this.errorMessage =
      `${record.fullName} has already checked out.`;
    return;
  }

  record.saving = true;
  this.errorMessage = '';
  this.successMessage = '';

  const checkOutTime = this.getCurrentTime();

  this.attendanceService.checkOut(
    record.id,
    this.organizationId,
    this.attendanceDate,
    checkOutTime
  )
  .pipe(
    finalize(() => {
      record.saving = false;
      this.cdr.markForCheck();
    })
  )
  .subscribe({
    next: (response: TeacherAttendance) => {
      record.attendance = response;
      record.draftStatus = response.status;

      this.successMessage =
        `${record.fullName} checked out successfully.`;

      this.cdr.markForCheck();
    },
    error: (error: any) => {
      this.errorMessage =
        error?.error?.message ??
        `Unable to check out ${record.fullName}.`;

      this.cdr.markForCheck();
    }
  });
}


  // ===================================
  // CHECK-IN / CHECK-OUT STATUS
  // ===================================

  getPunchStatus(record: StaffAttendanceRow): string {

    if (!record.attendance?.checkInTime) {
      return 'NOT CHECKED IN';
    }

    if (!record.attendance.checkOutTime) {
      return 'CHECKED IN';
    }

    return 'COMPLETED';
  }


  getPunchStatusClass(record: StaffAttendanceRow): string {

    if (!record.attendance?.checkInTime) {
      return 'not-checked-in';
    }

    if (!record.attendance.checkOutTime) {
      return 'checked-in';
    }

    return 'completed';
  }

  openWorkingHoursModal(record: StaffAttendanceRow): void {
    this.selectedStaffForDetails = record;
    this.showWorkingHoursModal = true;
  }

  closeWorkingHoursModal(): void {
    this.showWorkingHoursModal = false;
    this.selectedStaffForDetails = null;
  }

  getWorkingMinutes(record: StaffAttendanceRow): number {
    const checkIn = record.attendance?.checkInTime;
    const checkOut = record.attendance?.checkOutTime;

    if (!checkIn || !checkOut) {
      return 0;
    }

    const start = this.timeToMinutes(checkIn);
    const end = this.timeToMinutes(checkOut);

    return Math.max(0, end - start);
  }

  getWorkingHours(record: StaffAttendanceRow): string {
    const minutes = this.getWorkingMinutes(record);

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;
  }

  getLateMinutes(record: StaffAttendanceRow): number {
    const checkIn = record.attendance?.checkInTime;

    if (!checkIn) {
      return 0;
    }

    const actualMinutes = this.timeToMinutes(checkIn);
    const expectedMinutes = this.timeToMinutes(this.schoolStartTime);

    return Math.max(
      0,
      actualMinutes - expectedMinutes - this.lateGraceMinutes
    );
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return (hours * 60) + minutes;
  }


}
