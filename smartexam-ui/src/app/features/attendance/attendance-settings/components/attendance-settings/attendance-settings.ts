
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AttendanceSettings } from '../../../models/attendance-settings.model';
import { AttendanceSettingsService } from '../../../services/attendance-settings.service';

@Component({
  selector: 'app-attendance-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance-settings.html',
  styleUrl: './attendance-settings.css'
})
export class AttendanceSettingsComponent implements OnInit {

  activeTab = 'general';

  successMessage = '';
  errorMessage = '';

  isLoading = false;
  isSaving = false;


  readonly days = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
  ];

  readonly attendanceStatuses = [
    'PRESENT',
    'ABSENT',
    'LATE',
    'HALF_DAY',
    'LEAVE'
  ];

  private readonly defaultSettings: AttendanceSettings = {
    studentAttendanceEnabled: true,
    staffAttendanceEnabled: true,
    allowFutureAttendance: false,
    allowAttendanceEditing: true,
    workingDays: [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday'
    ],
    weeklyHolidays: ['Sunday'],
    lateAfter: '09:15',
    halfDayAfter: '12:00',
    notifyOnAbsence: true,
    notifyOnLate: true
  };

  settings: AttendanceSettings = this.createDefaultSettings();

constructor(
  private readonly attendanceSettingsService: AttendanceSettingsService,
  private readonly cdr: ChangeDetectorRef
) {}

  ngOnInit(): void {
    this.loadSettings();
  }

  private createDefaultSettings(): AttendanceSettings {
    return {
      ...this.defaultSettings,
      workingDays: [...this.defaultSettings.workingDays],
      weeklyHolidays: [...this.defaultSettings.weeklyHolidays]
    };
  }

  clearTimeMessage(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  // =========================================
  // LOAD SETTINGS
  // =========================================


  loadSettings(): void {

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.attendanceSettingsService.getSettings().subscribe({

      next: (response: AttendanceSettings) => {

        console.log('Attendance settings API response:', response);

        this.settings = {
          ...response,
          lateAfter: response.lateAfter?.substring(0, 5) || '09:15',
          halfDayAfter: response.halfDayAfter?.substring(0, 5) || '12:00',
          workingDays: [...(response.workingDays || [])],
          weeklyHolidays: [...(response.weeklyHolidays || [])]
        };

        this.isLoading = false;

        console.log('Loading state:', this.isLoading);

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Failed to load attendance settings:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to load attendance settings. Please try again.';

        this.isLoading = false;

        this.cdr.detectChanges();
      }
    });
  }


  // =========================================
  // TAB NAVIGATION
  // =========================================

  setActiveTab(tab: string): void {
    this.activeTab = tab;
    this.clearMessages();
  }

  // =========================================
  // WORKING DAYS
  // =========================================

  toggleWorkingDay(day: string): void {

    if (this.settings.workingDays.includes(day)) {

      this.settings.workingDays =
        this.settings.workingDays.filter(d => d !== day);

      if (!this.settings.weeklyHolidays.includes(day)) {
        this.settings.weeklyHolidays = [
          ...this.settings.weeklyHolidays,
          day
        ];
      }

    } else {

      this.settings.workingDays = [
        ...this.settings.workingDays,
        day
      ];

      this.settings.weeklyHolidays =
        this.settings.weeklyHolidays.filter(d => d !== day);
    }
     this.cdr.detectChanges();
    this.sortDays();
    this.clearMessages();
  }

  // =========================================
  // WEEKLY HOLIDAYS
  // =========================================

  toggleHoliday(day: string): void {

    if (this.settings.weeklyHolidays.includes(day)) {

      this.settings.weeklyHolidays =
        this.settings.weeklyHolidays.filter(d => d !== day);

      if (!this.settings.workingDays.includes(day)) {
        this.settings.workingDays = [
          ...this.settings.workingDays,
          day
        ];
      }

    } else {

      this.settings.weeklyHolidays = [
        ...this.settings.weeklyHolidays,
        day
      ];

      this.settings.workingDays =
        this.settings.workingDays.filter(d => d !== day);
    }
     this.cdr.detectChanges();
    this.sortDays();
    this.clearMessages();
  }

  private sortDays(): void {

    const sortByWeek = (a: string, b: string) =>
      this.days.indexOf(a) - this.days.indexOf(b);

    this.settings.workingDays.sort(sortByWeek);
    this.settings.weeklyHolidays.sort(sortByWeek);
  }

  isWorkingDay(day: string): boolean {
    return this.settings.workingDays.includes(day);
  }

  isHoliday(day: string): boolean {
    return this.settings.weeklyHolidays.includes(day);
  }

  // =========================================
  // SAVE SETTINGS
  // =========================================

  saveSettings(): void {

    this.clearMessages();

    if (!this.validateSettings()) {
      return;
    }

    this.isSaving = true;

    const request: AttendanceSettings = {
      studentAttendanceEnabled:
        this.settings.studentAttendanceEnabled,

      staffAttendanceEnabled:
        this.settings.staffAttendanceEnabled,

      allowFutureAttendance:
        this.settings.allowFutureAttendance,

      allowAttendanceEditing:
        this.settings.allowAttendanceEditing,

      workingDays: [...this.settings.workingDays],

      weeklyHolidays: [...this.settings.weeklyHolidays],

      lateAfter: this.settings.lateAfter,

      halfDayAfter: this.settings.halfDayAfter,

      notifyOnAbsence: this.settings.notifyOnAbsence,

      notifyOnLate: this.settings.notifyOnLate
    };

    this.attendanceSettingsService.saveSettings(request).subscribe({

      next: (response: AttendanceSettings) => {

        this.settings = {
          ...response,
          lateAfter: response.lateAfter.substring(0, 5),
          halfDayAfter: response.halfDayAfter.substring(0, 5),
          workingDays: [...response.workingDays],
          weeklyHolidays: [...response.weeklyHolidays]
        };

        this.successMessage =
          'Attendance settings saved successfully.';
       this.cdr.detectChanges();
        this.isSaving = false;
      },

      error: (error) => {

        console.error('Failed to save attendance settings:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to save attendance settings. Please try again.';
         this.cdr.detectChanges();
        this.isSaving = false;
      }
    });
  }

  // =========================================
  // VALIDATION
  // =========================================

  private validateSettings(): boolean {

    if (!this.settings.workingDays.length) {
      this.errorMessage =
        'Please select at least one working day.';
      return false;
    }

    const hasConflict = this.settings.workingDays.some(
      day => this.settings.weeklyHolidays.includes(day)
    );

    if (hasConflict) {
      this.errorMessage =
        'A day cannot be both a working day and a weekly holiday.';
      return false;
    }

    if (this.settings.lateAfter >= this.settings.halfDayAfter) {
      this.errorMessage =
        'Late arrival time must be earlier than the half-day threshold.';
      return false;
    }

    return true;
  }

  // =========================================
  // RESET SETTINGS
  // =========================================

  resetSettings(): void {

    this.settings = this.createDefaultSettings();

    this.successMessage = '';
     this.cdr.detectChanges();
    this.errorMessage =
      'Default values restored locally. Click Save Settings to persist them.';
  }

  // =========================================
  // MESSAGE HANDLING
  // =========================================

  private clearMessages(): void {
     this.cdr.detectChanges();
    this.successMessage = '';
    this.errorMessage = '';
  }
}
