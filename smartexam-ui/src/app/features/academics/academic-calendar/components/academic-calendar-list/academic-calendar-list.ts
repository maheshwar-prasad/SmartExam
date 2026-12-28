
import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { AcademicCalendarService } from '../../services/academic-calendar.service';
import { AcademicCalendar } from '../../models/academic-calendar.model';

interface CalendarDay {
  date: Date;
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: AcademicCalendar[];
}
interface ScheduleWarning {
  firstEvent: AcademicCalendar;
  secondEvent: AcademicCalendar;
  warningType: 'EXAM_HOLIDAY' | 'EXAM_EXAM' | 'EXAM_EVENT';
  message: string;
  overlapStart: string;
  overlapEnd: string;
}
@Component({
  selector: 'app-academic-calendar-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './academic-calendar-list.html',
  styleUrl: './academic-calendar-list.scss'
})
export class AcademicCalendarListComponent implements OnInit {

  events: AcademicCalendar[] = [];

  searchTerm = '';
  selectedType = '';
  selectedStatus = 'ALL';

  loading = false;
  errorMessage = '';
  successMessage = '';

  currentPage = 1;
  pageSize = 8;

  viewMode: 'LIST' | 'MONTH' = 'LIST';

  selectedMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  );

  readonly weekdays = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
  ];

  readonly eventTypes = [
    { value: 'EXAM', label: 'Examination' },
    { value: 'HOLIDAY', label: 'Holiday' },
    { value: 'SCHOOL_EVENT', label: 'School Event' },
    { value: 'ASSIGNMENT', label: 'Assignment' },
    { value: 'ACADEMIC', label: 'Academic' },
    { value: 'OTHER', label: 'Other' }
  ];

  private readonly cdr = inject(ChangeDetectorRef);

  constructor(
    private calendarService: AcademicCalendarService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.loading = true;
    this.errorMessage = '';

    // Organization is derived from the authenticated backend user.
    this.calendarService.getAll().subscribe({
      next: (data) => {
        this.events = data ?? [];
        this.currentPage = 1;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error?.error?.message ||
          'Unable to load academic calendar events.';
        this.cdr.detectChanges();
      }
    });
  }

  get filteredEvents(): AcademicCalendar[] {
    const term = this.searchTerm.trim().toLowerCase();

    return this.events.filter(event => {
      const matchesSearch =
        !term ||
        event.title?.toLowerCase().includes(term) ||
        event.location?.toLowerCase().includes(term) ||
        event.description?.toLowerCase().includes(term) ||
        event.academicSessionName?.toLowerCase().includes(term);

      const matchesType =
        !this.selectedType || event.eventType === this.selectedType;

      const matchesStatus =
        this.selectedStatus === 'ALL' ||
        (this.selectedStatus === 'ACTIVE' && event.active) ||
        (this.selectedStatus === 'INACTIVE' && !event.active);

      return matchesSearch && matchesType && matchesStatus;
    });
  }

  get paginatedEvents(): AcademicCalendar[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredEvents.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(
      1,
      Math.ceil(this.filteredEvents.length / this.pageSize)
    );
  }

  get activeCount(): number {
    return this.events.filter(event => event.active).length;
  }

  get examCount(): number {
    return this.events.filter(event => event.eventType === 'EXAM').length;
  }

  get holidayCount(): number {
    return this.events.filter(event => event.eventType === 'HOLIDAY').length;
  }

  get upcomingCount(): number {
    const today = this.toDateKey(new Date());

    return this.events.filter(event =>
      event.active && event.endDate >= today
    ).length;
  }

  get firstVisibleItem(): number {
    return this.filteredEvents.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastVisibleItem(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredEvents.length
    );
  }

  // Monthly calendar

  get monthTitle(): string {
    return this.selectedMonth.toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric'
    });
  }

  get calendarDays(): CalendarDay[] {
    const year = this.selectedMonth.getFullYear();
    const month = this.selectedMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const mondayOffset = (firstDay.getDay() + 6) % 7;

    const gridStart = new Date(year, month, 1 - mondayOffset);
    const todayKey = this.toDateKey(new Date());

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + index
      );

      const dateKey = this.toDateKey(date);

      return {
        date,
        dateKey,
        dayNumber: date.getDate(),
        isCurrentMonth: date.getMonth() === month,
        isToday: dateKey === todayKey,
        events: this.filteredEvents.filter(event =>
          this.eventOverlapsDate(event, dateKey)
        )
      };
    });
  }

  previousMonth(): void {
    this.selectedMonth = new Date(
      this.selectedMonth.getFullYear(),
      this.selectedMonth.getMonth() - 1,
      1
    );
  }

  nextMonth(): void {
    this.selectedMonth = new Date(
      this.selectedMonth.getFullYear(),
      this.selectedMonth.getMonth() + 1,
      1
    );
  }

  goToToday(): void {
    const today = new Date();

    this.selectedMonth = new Date(
      today.getFullYear(),
      today.getMonth(),
      1
    );
  }

  setView(mode: 'LIST' | 'MONTH'): void {
    this.viewMode = mode;
  }

  private eventOverlapsDate(
    event: AcademicCalendar,
    dateKey: string
  ): boolean {
    const start = this.normalizeDate(event.startDate);
    const end = this.normalizeDate(event.endDate);

    return !!start && !!end && start <= dateKey && end >= dateKey;
  }

  private normalizeDate(value: string | undefined): string {
    return value ? value.substring(0, 10) : '';
  }

  private toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  onFilterChange(): void {
    this.currentPage = 1;
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  createEvent(): void {
    this.router.navigate(['/academics/academic-calendar/create']);
  }

  viewEvent(id: number): void {
    this.router.navigate(['/academics/academic-calendar/view', id]);
  }

  editEvent(id: number): void {
    this.router.navigate(['/academics/academic-calendar/edit', id]);
  }

  toggleStatus(event: AcademicCalendar): void {
    const wasActive = event.active;

    const request = wasActive
      ? this.calendarService.deactivate(event.id)
      : this.calendarService.activate(event.id);

    this.errorMessage = '';
    this.successMessage = '';

    request.subscribe({
      next: () => {
        this.successMessage = wasActive
          ? 'Event deactivated successfully.'
          : 'Event activated successfully.';

        this.loadEvents();
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message || 'Unable to update event status.';
      }
    });
  }

  deleteEvent(event: AcademicCalendar): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.title}"?`
    );

    if (!confirmed) {
      return;
    }

    this.calendarService.delete(event.id).subscribe({
      next: () => {
        this.successMessage = 'Event deleted successfully.';
        this.loadEvents();
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message || 'Unable to delete event.';
      }
    });
  }

  eventTypeLabel(type: string): string {
    return this.eventTypes.find(item => item.value === type)?.label ?? type;
  }

  eventTypeClass(type: string): string {
    return type.toLowerCase().replaceAll('_', '-');
  }

  formatDate(date: string): string {
    if (!date) {
      return '';
    }

    return new Date(`${date.substring(0, 10)}T00:00:00`)
      .toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
  }

  get scheduleWarnings(): ScheduleWarning[] {
    const activeEvents = this.events.filter(event =>
      event.active &&
      event.startDate &&
      event.endDate
    );

    const warnings: ScheduleWarning[] = [];

    for (let i = 0; i < activeEvents.length; i++) {
      for (let j = i + 1; j < activeEvents.length; j++) {

        const first = activeEvents[i];
        const second = activeEvents[j];

        if (first.id === second.id) {
          continue;
        }

        const firstStart = first.startDate.substring(0, 10);
        const firstEnd = first.endDate.substring(0, 10);
        const secondStart = second.startDate.substring(0, 10);
        const secondEnd = second.endDate.substring(0, 10);

        // No overlapping date range.
        if (firstStart > secondEnd || secondStart > firstEnd) {
          continue;
        }

        const firstType = first.eventType;
        const secondType = second.eventType;

        let warningType: ScheduleWarning['warningType'] | null = null;
        let message = '';

        if (
          firstType === 'EXAM' &&
          secondType === 'EXAM'
        ) {
          warningType = 'EXAM_EXAM';
          message = 'Two examinations overlap.';
        } else if (
          (firstType === 'EXAM' && secondType === 'HOLIDAY') ||
          (firstType === 'HOLIDAY' && secondType === 'EXAM')
        ) {
          warningType = 'EXAM_HOLIDAY';
          message = 'An examination overlaps with a holiday.';
        } else if (
          (firstType === 'EXAM' && secondType === 'SCHOOL_EVENT') ||
          (firstType === 'SCHOOL_EVENT' && secondType === 'EXAM')
        ) {
          warningType = 'EXAM_EVENT';
          message = 'An examination overlaps with a school event.';
        }

        if (warningType) {
          warnings.push({
            firstEvent: first,
            secondEvent: second,
            warningType,
            message,
            overlapStart: firstStart > secondStart
              ? firstStart
              : secondStart,
            overlapEnd: firstEnd < secondEnd
              ? firstEnd
              : secondEnd
          });
        }
      }
    }

    return warnings;
  }

  get examHolidayConflictCount(): number {
    return this.scheduleWarnings.filter(
      warning => warning.warningType === 'EXAM_HOLIDAY'
    ).length;
  }

  get examExamConflictCount(): number {
    return this.scheduleWarnings.filter(
      warning => warning.warningType === 'EXAM_EXAM'
    ).length;
  }

  get examEventConflictCount(): number {
    return this.scheduleWarnings.filter(
      warning => warning.warningType === 'EXAM_EVENT'
    ).length;
  }

  formatWarningDateRange(start: string, end: string): string {
    if (start === end) {
      return this.formatDate(start);
    }

    return `${this.formatDate(start)} - ${this.formatDate(end)}`;
  }

  getWarningIcon(type: ScheduleWarning['warningType']): string {
    switch (type) {
      case 'EXAM_HOLIDAY':
        return 'event_busy';
      case 'EXAM_EXAM':
        return 'warning';
      case 'EXAM_EVENT':
        return 'event_note';
      default:
        return 'info';
    }
  }

  openWarningEvent(event: AcademicCalendar): void {
    this.viewEvent(event.id);
  }
}
