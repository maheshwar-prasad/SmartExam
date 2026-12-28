import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  DayOfWeek,
  TeacherTimetable
} from '../../../../staff/teacher-timetable/models/teacher-timetable.model';

import {
  TeacherTimetableService
} from '../../../../staff/teacher-timetable/services/teacher-timetable.service';

@Component({
  selector: 'app-room-timetable-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './room-timetable-list.html',
  styleUrl: './room-timetable-list.css'
})
export class RoomTimetableListComponent implements OnInit {
  private readonly timetableService = inject(TeacherTimetableService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly days: { value: DayOfWeek | 'ALL'; label: string }[] = [
    { value: 'ALL', label: 'All days' },
    { value: 'MONDAY', label: 'Monday' },
    { value: 'TUESDAY', label: 'Tuesday' },
    { value: 'WEDNESDAY', label: 'Wednesday' },
    { value: 'THURSDAY', label: 'Thursday' },
    { value: 'FRIDAY', label: 'Friday' },
    { value: 'SATURDAY', label: 'Saturday' },
    { value: 'SUNDAY', label: 'Sunday' }
  ];

  timetables: TeacherTimetable[] = [];
  filteredTimetables: TeacherTimetable[] = [];
  displayedTimetables: TeacherTimetable[] = [];

  searchText = '';
  roomFilter = 'ALL';
  dayFilter: DayOfWeek | 'ALL' = 'ALL';
  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';

  currentPage = 1;
  pageSize = 10;
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadTimetables();
  }

  loadTimetables(): void {
    this.loading = true;
    this.errorMessage = '';

    this.timetableService.getTimetables().subscribe({
      next: response => {
        this.timetables = (response ?? []).slice().sort((a, b) => {
          const roomCompare = (a.roomNumber ?? '').localeCompare(b.roomNumber ?? '');
          if (roomCompare !== 0) return roomCompare;

          const dayCompare = this.dayOrder(a.dayOfWeek) - this.dayOrder(b.dayOfWeek);
          if (dayCompare !== 0) return dayCompare;

          return (a.startTime ?? '').localeCompare(b.startTime ?? '');
        });

        this.applyFilters();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        console.error('Unable to load room timetables:', error);
        this.errorMessage =
          error?.error?.message ??
          error?.message ??
          'Unable to load room timetables.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get roomOptions(): string[] {
    return [...new Set(
      this.timetables
        .map(item => item.roomNumber?.trim())
        .filter((room): room is string => !!room)
    )].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }

  applyFilters(): void {
    const keyword = this.searchText.trim().toLowerCase();

    this.filteredTimetables = this.timetables.filter(item => {
      const room = item.roomNumber ?? '';
      const matchesRoom =
        this.roomFilter === 'ALL' || room === this.roomFilter;

      const matchesDay =
        this.dayFilter === 'ALL' || item.dayOfWeek === this.dayFilter;

      const matchesStatus =
        this.statusFilter === 'ALL' ||
        (this.statusFilter === 'ACTIVE' && item.active) ||
        (this.statusFilter === 'INACTIVE' && !item.active);

      const searchable = [
        room,
        item.teacherName,
        item.teacherCode,
        item.subjectName,
        item.subjectCode,
        item.classRoomName,
        item.classRoomCode,
        item.sectionName,
        item.sectionCode,
        item.academicSessionName
      ].filter(Boolean).join(' ').toLowerCase();

      return matchesRoom && matchesDay && matchesStatus &&
        (!keyword || searchable.includes(keyword));
    });

    this.currentPage = 1;
    this.updateDisplayedTimetables();
  }

  clearFilters(): void {
    this.searchText = '';
    this.roomFilter = 'ALL';
    this.dayFilter = 'ALL';
    this.statusFilter = 'ALL';
    this.applyFilters();
  }

  updateDisplayedTimetables(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    this.displayedTimetables = this.filteredTimetables.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredTimetables.length / this.pageSize));
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  get displayedStartIndex(): number {
    return this.filteredTimetables.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get displayedEndIndex(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredTimetables.length);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updateDisplayedTimetables();
  }

  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  createTimetable(): void {
    this.router.navigate(['/academics/room-timetable/create']);
  }

  viewTimetable(id: number): void {
    this.router.navigate(['/academics/room-timetable/view', id]);
  }

  editTimetable(id: number): void {
    this.router.navigate(['/academics/room-timetable/edit', id]);
  }

  toggleStatus(item: TeacherTimetable): void {
    const action$ = item.active
      ? this.timetableService.deactivateTimetable(item.id)
      : this.timetableService.activateTimetable(item.id);

    this.loading = true;
    action$.subscribe({
      next: () => {
        item.active = !item.active;
        this.loading = false;
        this.applyFilters();
        this.cdr.detectChanges();
      },
      error: error => {
        console.error('Unable to update timetable status:', error);
        this.errorMessage =
          error?.error?.message ??
          error?.message ??
          'Unable to update timetable status.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  refresh(): void {
    this.clearFilters();
    this.loadTimetables();
  }

  formatDay(day?: string | null): string {
    if (!day) return '—';
    return day.charAt(0) + day.slice(1).toLowerCase();
  }

  formatTime(time?: string | null): string {
    if (!time) return '—';
    const [hourText, minute = '00'] = time.split(':');
    const hour = Number(hourText);
    if (!Number.isFinite(hour)) return time;

    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minute} ${period}`;
  }

  getTimeRange(item: TeacherTimetable): string {
    return `${this.formatTime(item.startTime)} – ${this.formatTime(item.endTime)}`;
  }

  private dayOrder(day: DayOfWeek): number {
    return this.days.findIndex(item => item.value === day);
  }
}
