
import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import {
  TeacherTimetable,
  DayOfWeek
} from '../../models/teacher-timetable.model';

import {
  TeacherTimetableService
} from '../../services/teacher-timetable.service';

@Component({
  selector: 'app-teacher-timetable-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './teacher-timetable-list.html',
  styleUrl: './teacher-timetable-list.scss'
})
export class TeacherTimetableListComponent implements OnInit {

  private readonly router = inject(Router);
  private readonly timetableService = inject(TeacherTimetableService);
  private readonly cdr = inject(ChangeDetectorRef);

  timetables: TeacherTimetable[] = [];
  filteredTimetables: TeacherTimetable[] = [];
  displayedTimetables: TeacherTimetable[] = [];

  loading = false;
  errorMessage = '';

  searchText = '';
  dayFilter: 'ALL' | DayOfWeek = 'ALL';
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
          this.timetables = Array.isArray(response)
            ? response
            : [];

          this.applyFilters();
        },
        error: (error: HttpErrorResponse) => {
          console.error('Unable to load teacher timetable', error);

          this.timetables = [];
          this.applyFilters();

          this.errorMessage =
            error.error?.message ??
            'Unable to load teacher timetable.';
        }
      });
  }

  onSearch(): void {
    this.applyFilters();
  }

  onDayChange(): void {
    this.applyFilters();
  }

  onStatusChange(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    const search = this.searchText.trim().toLowerCase();

    this.filteredTimetables = this.timetables.filter(item => {

      const teacherName =
        (item.teacherName || item.teacherCode || '').toLowerCase();

      const subjectName =
        (item.subjectName || item.subjectCode || '').toLowerCase();

      const className =
        (item.classRoomName || item.classRoomCode || '').toLowerCase();

      const sectionName =
        (item.sectionName || item.sectionCode || '').toLowerCase();

      const room =
        (item.roomNumber || '').toLowerCase();

      const matchesSearch =
        !search ||
        teacherName.includes(search) ||
        subjectName.includes(search) ||
        className.includes(search) ||
        sectionName.includes(search) ||
        room.includes(search);

      const matchesDay =
        this.dayFilter === 'ALL' ||
        item.dayOfWeek === this.dayFilter;

      const matchesStatus =
        this.statusFilter === 'ALL' ||
        (this.statusFilter === 'ACTIVE' && item.active) ||
        (this.statusFilter === 'INACTIVE' && !item.active);

      return matchesSearch && matchesDay && matchesStatus;
    });

    this.currentPage = 0;
    this.updateDisplayedTimetables();
  }

  clearFilters(): void {
    this.searchText = '';
    this.dayFilter = 'ALL';
    this.statusFilter = 'ALL';

    this.applyFilters();
  }

  updateDisplayedTimetables(): void {
    const start = this.currentPage * this.pageSize;

    this.displayedTimetables =
      this.filteredTimetables.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(
      this.filteredTimetables.length / this.pageSize
    );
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
    if (!this.hasPreviousPage) {
      return;
    }

    this.currentPage--;
    this.updateDisplayedTimetables();
  }

  nextPage(): void {
    if (!this.hasNextPage) {
      return;
    }

    this.currentPage++;
    this.updateDisplayedTimetables();
  }

  createTimetable(): void {
    this.router.navigate([
      '/staff/teacher-timetable/create'
    ]);
  }

  viewTimetable(id: number): void {
    this.router.navigate([
      '/staff/teacher-timetable/view',
      id
    ]);
  }

  editTimetable(id: number): void {
    this.router.navigate([
      '/staff/teacher-timetable/edit',
      id
    ]);
  }

  activateTimetable(item: TeacherTimetable): void {
    this.timetableService.activateTimetable(item.id)
      .subscribe({
        next: (updated: TeacherTimetable) => {
          this.replaceTimetable(updated);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage =
            error.error?.message ??
            'Unable to activate timetable.';
        }
      });
  }

  deactivateTimetable(item: TeacherTimetable): void {
    this.timetableService.deactivateTimetable(item.id)
      .subscribe({
        next: (updated: TeacherTimetable) => {
          this.replaceTimetable(updated);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage =
            error.error?.message ??
            'Unable to deactivate timetable.';
        }
      });
  }

  private replaceTimetable(updated: TeacherTimetable): void {
    const index = this.timetables.findIndex(
      item => item.id === updated.id
    );

    if (index !== -1) {
      this.timetables[index] = updated;
    }

    this.applyFilters();
  }

  deleteTimetable(item: TeacherTimetable): void {
    const confirmed = window.confirm(
      `Delete timetable for ${this.getTeacherName(item)}?`
    );

    if (!confirmed) {
      return;
    }

    this.timetableService.deleteTimetable(item.id)
      .subscribe({
        next: () => {
          this.timetables = this.timetables.filter(
            timetable => timetable.id !== item.id
          );

          this.applyFilters();
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage =
            error.error?.message ??
            'Unable to delete timetable.';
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
    if (!time) {
      return '-';
    }

    const [hourText, minute] = time.split(':');
    const hour = Number(hourText);

    if (Number.isNaN(hour)) {
      return time;
    }

    return `${hour % 12 || 12}:${minute} ${
      hour >= 12 ? 'PM' : 'AM'
    }`;
  }

  formatTimeRange(item: TeacherTimetable): string {
    return `${this.formatTime(item.startTime)} - ${
      this.formatTime(item.endTime)
    }`;
  }
}
