
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import {
  TeacherTimetable,
  DayOfWeek
} from '../../../../staff/teacher-timetable/models/teacher-timetable.model';

import {
  TeacherTimetableService
} from '../../../../staff/teacher-timetable/services/teacher-timetable.service';

@Component({
  selector: 'app-class-timetable-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './class-timetable-list.html',
  styleUrl: './class-timetable-list.css'
})
export class ClassTimetableListComponent implements OnInit {

  private readonly router = inject(Router);
  private readonly timetableService = inject(TeacherTimetableService);
  private readonly cdr = inject(ChangeDetectorRef);

  timetables: TeacherTimetable[] = [];
  filteredTimetables: TeacherTimetable[] = [];
  displayedTimetables: TeacherTimetable[] = [];

  loading = false;
  errorMessage = '';

  searchText = '';
  selectedClass = 'ALL';
  selectedSection = 'ALL';
  selectedDay: 'ALL' | DayOfWeek = 'ALL';
  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';

  currentPage = 0;
  pageSize = 10;

  readonly days: DayOfWeek[] = [
    'MONDAY',
    'TUESDAY',
    'WEDNESDAY',
    'THURSDAY',
    'FRIDAY',
    'SATURDAY',
    'SUNDAY'
  ];

  // Timetable display mode
  viewMode: 'LIST' | 'WEEK' = 'LIST';

  readonly weekdays: DayOfWeek[] = [
    'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'
  ];

  /** Active timetable entries for the selected class and section. */
  get weeklyTimetables(): TeacherTimetable[] {
    if (this.selectedClass === 'ALL' || this.selectedSection === 'ALL') {
      return [];
    }

    return this.timetables.filter(item =>
      item.active &&
      (item.classRoomName || item.classRoomCode) === this.selectedClass &&
      (item.sectionName || item.sectionCode) === this.selectedSection
    );
  }

  /** Distinct time ranges used as rows in the weekly grid. */
  get weeklyPeriods(): { key: string; startTime: string; endTime: string }[] {
    const periods = new Map<string, { key: string; startTime: string; endTime: string }>();

    for (const item of this.weeklyTimetables) {
      const key = `${item.startTime}|${item.endTime}`;
      if (!periods.has(key)) {
        periods.set(key, { key, startTime: item.startTime, endTime: item.endTime });
      }
    }

    return [...periods.values()].sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  getTimetableForPeriod(day: DayOfWeek, startTime: string, endTime: string): TeacherTimetable | undefined {
    return this.weeklyTimetables.find(item =>
      item.dayOfWeek === day && item.startTime === startTime && item.endTime === endTime
    );
  }

  setViewMode(mode: 'LIST' | 'WEEK'): void {
    this.viewMode = mode;
  }

  ngOnInit(): void {
    this.loadTimetables();
  }

  loadTimetables(): void {
    this.loading = true;
    this.errorMessage = '';

    this.timetableService.getTimetables()
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response: TeacherTimetable[]) => {
          this.timetables = Array.isArray(response) ? response : [];
          this.applyFilters();
        },
        error: (error: HttpErrorResponse) => {
          console.error('Unable to load class timetable', error);
          this.timetables = [];
          this.applyFilters();
          this.errorMessage =
            error.error?.message ?? 'Unable to load class timetable.';
        }
      });
  }

  get classes(): string[] {
    return [...new Set(
      this.timetables
        .map(item => item.classRoomName || item.classRoomCode || '')
        .filter(Boolean)
    )].sort();
  }

  get sections(): string[] {
    return [...new Set(
      this.timetables
        .filter(item =>
          this.selectedClass === 'ALL' ||
          (item.classRoomName || item.classRoomCode) === this.selectedClass
        )
        .map(item => item.sectionName || item.sectionCode || '')
        .filter(Boolean)
    )].sort();
  }

  applyFilters(): void {
    const search = this.searchText.trim().toLowerCase();

    this.filteredTimetables = this.timetables.filter(item => {
      const className =
        (item.classRoomName || item.classRoomCode || '').toLowerCase();

      const sectionName =
        (item.sectionName || item.sectionCode || '').toLowerCase();

      const subjectName =
        (item.subjectName || item.subjectCode || '').toLowerCase();

      const teacherName =
        (item.teacherName || item.teacherCode || '').toLowerCase();

      const room = (item.roomNumber || '').toLowerCase();

      const matchesSearch =
        !search ||
        className.includes(search) ||
        sectionName.includes(search) ||
        subjectName.includes(search) ||
        teacherName.includes(search) ||
        room.includes(search);

      const matchesClass =
        this.selectedClass === 'ALL' ||
        (item.classRoomName || item.classRoomCode) === this.selectedClass;

      const matchesSection =
        this.selectedSection === 'ALL' ||
        (item.sectionName || item.sectionCode) === this.selectedSection;

      const matchesDay =
        this.selectedDay === 'ALL' ||
        item.dayOfWeek === this.selectedDay;

      const matchesStatus =
        this.statusFilter === 'ALL' ||
        (this.statusFilter === 'ACTIVE' && item.active) ||
        (this.statusFilter === 'INACTIVE' && !item.active);

      return matchesSearch &&
        matchesClass &&
        matchesSection &&
        matchesDay &&
        matchesStatus;
    });

    this.currentPage = 0;
    this.updateDisplayedTimetables();
  }

  onClassChange(): void {
    this.selectedSection = 'ALL';
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedClass = 'ALL';
    this.selectedSection = 'ALL';
    this.selectedDay = 'ALL';
    this.statusFilter = 'ALL';
    this.applyFilters();
  }

  updateDisplayedTimetables(): void {
    const start = this.currentPage * this.pageSize;
    this.displayedTimetables =
      this.filteredTimetables.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredTimetables.length / this.pageSize);
  }

  get displayedStartIndex(): number {
    return this.filteredTimetables.length
      ? this.currentPage * this.pageSize + 1
      : 0;
  }

  get displayedEndIndex(): number {
    return Math.min(
      (this.currentPage + 1) * this.pageSize,
      this.filteredTimetables.length
    );
  }

  get hasPreviousPage(): boolean {
    return this.currentPage > 0;
  }

  get hasNextPage(): boolean {
    return this.currentPage < this.totalPages - 1;
  }

  previousPage(): void {
    if (!this.hasPreviousPage) return;
    this.currentPage--;
    this.updateDisplayedTimetables();
  }

  nextPage(): void {
    if (!this.hasNextPage) return;
    this.currentPage++;
    this.updateDisplayedTimetables();
  }

  createTimetable(): void {
    this.router.navigate(['/academics/class-timetable/create']);
  }

  viewTimetable(id: number): void {
    this.router.navigate(['/academics/class-timetable/view', id]);
  }

  editTimetable(id: number): void {
    this.router.navigate(['/academics/class-timetable/edit', id]);
  }

  activateTimetable(item: TeacherTimetable): void {
    this.timetableService.activateTimetable(item.id).subscribe({
      next: (updated: TeacherTimetable) => {
        this.replaceTimetable(updated);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage =
          error.error?.message ?? 'Unable to activate timetable.';
      }
    });
  }

  deactivateTimetable(item: TeacherTimetable): void {
    this.timetableService.deactivateTimetable(item.id).subscribe({
      next: (updated: TeacherTimetable) => {
        this.replaceTimetable(updated);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage =
          error.error?.message ?? 'Unable to deactivate timetable.';
      }
    });
  }

  private replaceTimetable(updated: TeacherTimetable): void {
    const index = this.timetables.findIndex(item => item.id === updated.id);

    if (index !== -1) {
      this.timetables[index] = updated;
    }

    this.applyFilters();
  }

  deleteTimetable(item: TeacherTimetable): void {
    if (!window.confirm(
      `Delete timetable for ${this.getClassName(item)} - ${this.getSectionName(item)}?`
    )) {
      return;
    }

    this.timetableService.deleteTimetable(item.id).subscribe({
      next: () => {
        this.timetables = this.timetables.filter(
          timetable => timetable.id !== item.id
        );
        this.applyFilters();
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage =
          error.error?.message ?? 'Unable to delete timetable.';
      }
    });
  }

  getTeacherName(item: TeacherTimetable): string {
    return item.teacherName || item.teacherCode || 'N/A';
  }

  getClassName(item: TeacherTimetable): string {
    return item.classRoomName || item.classRoomCode || 'N/A';
  }

  getSectionName(item: TeacherTimetable): string {
    return item.sectionName || item.sectionCode || 'N/A';
  }

  formatDay(day: DayOfWeek): string {
    return day
      ? day.charAt(0) + day.slice(1).toLowerCase()
      : 'N/A';
  }

  formatTime(time: string): string {
    if (!time) return '-';

    const [hourText, minute] = time.split(':');
    const hour = Number(hourText);

    if (Number.isNaN(hour)) return time;

    return `${hour % 12 || 12}:${minute} ${hour >= 12 ? 'PM' : 'AM'}`;
  }

  formatTimeRange(item: TeacherTimetable): string {
    return `${this.formatTime(item.startTime)} - ${this.formatTime(item.endTime)}`;
  }
}
