
import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';

import { AcademicCalendar } from '../../models/academic-calendar.model';
import { AcademicCalendarService } from '../../services/academic-calendar.service';

@Component({
  selector: 'app-academic-calendar-view',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './academic-calendar-view.html',
  styleUrl: './academic-calendar-view.scss'
})
export class AcademicCalendarViewComponent implements OnInit {

  event: AcademicCalendar | null = null;

  loading = false;
  errorMessage = '';

  readonly eventTypes = [
    { value: 'EXAM', label: 'Examination' },
    { value: 'HOLIDAY', label: 'Holiday' },
    { value: 'SCHOOL_EVENT', label: 'School Event' },
    { value: 'ASSIGNMENT', label: 'Assignment' },
    { value: 'ACADEMIC', label: 'Academic Activity' },
    { value: 'OTHER', label: 'Other' }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private calendarService: AcademicCalendarService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.errorMessage = 'Invalid academic calendar event ID.';
      return;
    }

    this.loadEvent(id);
  }

  loadEvent(id: number): void {
    this.loading = true;
    this.errorMessage = '';
    this.event = null;

    this.calendarService.getById(id)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response: any) => {

          // Supports both direct response and wrapped response.
          const data =
            response?.data ??
            response?.result ??
            response?.item ??
            response;

          if (!data || !data.id) {
            this.errorMessage =
              'The API returned an invalid academic calendar event.';
            return;
          }

          this.event = data as AcademicCalendar;
          this.cdr.detectChanges();
        },

        error: (error) => {
          console.error('Academic Calendar API Error:', error);

          this.event = null;
          this.errorMessage =
            error?.error?.message ||
            'Unable to load academic calendar event.';

          this.cdr.detectChanges();
        }
      });
  }

  get eventTypeLabel(): string {
    if (!this.event) {
      return '';
    }

    return this.eventTypes.find(
      type => type.value === this.event?.eventType
    )?.label ?? this.event.eventType;
  }

  get eventTypeClass(): string {
    return (this.event?.eventType ?? 'OTHER')
      .toLowerCase()
      .replaceAll('_', '-');
  }

  formatDate(date: string | undefined): string {
    if (!date) {
      return 'Not available';
    }

    const parsedDate = new Date(`${date.substring(0, 10)}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  formatDateTime(date: string | undefined): string {
    if (!date) {
      return 'Not available';
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  editEvent(): void {
    if (!this.event) {
      return;
    }

    this.router.navigate([
      '/academics/academic-calendar/edit',
      this.event.id
    ]);
  }

  goBack(): void {
    this.router.navigate(['/academics/academic-calendar']);
  }
}
