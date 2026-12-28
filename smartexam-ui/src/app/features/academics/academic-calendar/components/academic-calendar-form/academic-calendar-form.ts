
import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';

import {
  AcademicCalendar,
  AcademicCalendarRequest
} from '../../models/academic-calendar.model';

import { AcademicCalendarService } from '../../services/academic-calendar.service';
import { AcademicSessionService } from '../../../../institution/academic-session/academic-session.service';

@Component({
  selector: 'app-academic-calendar-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  templateUrl: './academic-calendar-form.html',
  styleUrl: './academic-calendar-form.scss'
})
export class AcademicCalendarFormComponent implements OnInit {

  form!: FormGroup;

  eventId: number | null = null;
  isEditMode = false;

  loading = false;
  saving = false;

  errorMessage = '';

  academicSessions: any[] = [];

  private readonly cdr = inject(ChangeDetectorRef);

  readonly eventTypes = [
    { value: 'EXAM', label: 'Examination' },
    { value: 'HOLIDAY', label: 'Holiday' },
    { value: 'SCHOOL_EVENT', label: 'School Event' },
    { value: 'ASSIGNMENT', label: 'Assignment' },
    { value: 'ACADEMIC', label: 'Academic Activity' },
    { value: 'OTHER', label: 'Other' }
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private calendarService: AcademicCalendarService,
    private academicSessionService: AcademicSessionService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadAcademicSessions();

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.eventId = Number(id);
      this.isEditMode = true;
      this.loadEvent(this.eventId);
    }
  }

  private initializeForm(): void {
    this.form = this.fb.group({
      academicSessionId: [null, Validators.required],
      title: ['', [
        Validators.required,
        Validators.maxLength(200)
      ]],
      eventType: ['EXAM', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      description: ['', Validators.maxLength(1000)],
      location: ['', Validators.maxLength(200)],
      allDay: [true, Validators.required],
      active: [true, Validators.required]
    });

    this.form.get('startDate')?.valueChanges.subscribe(() => {
      this.validateDateRange();
    });

    this.form.get('endDate')?.valueChanges.subscribe(() => {
      this.validateDateRange();
    });
  }

  private loadAcademicSessions(): void {
    this.academicSessionService.getAcademicSessions().subscribe({
      next: (response: any) => {
        this.academicSessions = Array.isArray(response)
          ? response
          : response?.data ?? response?.content ?? [];

        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage =
          'Unable to load academic sessions. Please try again.';
      }
    });
  }

  private loadEvent(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.calendarService.getById(id)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (event: AcademicCalendar) => {
          this.form.patchValue({
            academicSessionId: event.academicSessionId,
            title: event.title,
            eventType: event.eventType,
            startDate: event.startDate,
            endDate: event.endDate,
            description: event.description ?? '',
            location: event.location ?? '',
            allDay: event.allDay,
            active: event.active
          });
        this.cdr.detectChanges();
        },
        error: (error) => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to load the calendar event.';
        }
      });
  }

  private validateDateRange(): void {
    const startDate = this.form?.get('startDate')?.value;
    const endDate = this.form?.get('endDate')?.value;
    const endControl = this.form?.get('endDate');

    if (!endControl) {
      return;
    }

    const errors = { ...(endControl.errors ?? {}) };

    delete errors['dateRange'];

    if (startDate && endDate && endDate < startDate) {
      errors['dateRange'] = true;
    }

    endControl.setErrors(
      Object.keys(errors).length > 0 ? errors : null
    );
  }

  get isDateRangeInvalid(): boolean {
    return !!this.form.get('endDate')?.hasError('dateRange');
  }

  get selectedEventType(): string {
    return this.form.get('eventType')?.value ?? 'EXAM';
  }

  get pageTitle(): string {
    return this.isEditMode
      ? 'Edit Calendar Event'
      : 'Create Calendar Event';
  }

  get pageDescription(): string {
    return this.isEditMode
      ? 'Update the details of your academic calendar event.'
      : 'Schedule examinations, holidays and other academic activities.';
  }

  get sessionIdField(): string {
    return 'academicSessionId';
  }

  save(): void {
    this.errorMessage = '';

    this.form.markAllAsTouched();
    this.validateDateRange();

    if (this.form.invalid || this.saving) {
      return;
    }

    const value = this.form.getRawValue();

    const request: AcademicCalendarRequest = {
      academicSessionId: Number(value.academicSessionId),
      title: value.title.trim(),
      eventType: value.eventType,
      startDate: value.startDate,
      endDate: value.endDate,
      description: value.description?.trim() || '',
      location: value.location?.trim() || '',
      allDay: Boolean(value.allDay),
      active: Boolean(value.active)
    };

    this.saving = true;

    const operation = this.isEditMode && this.eventId
      ? this.calendarService.update(this.eventId, request)
      : this.calendarService.create(request);

    operation
      .pipe(finalize(() => this.saving = false))
      .subscribe({
        next: () => {
          this.router.navigate(['/academics/academic-calendar']);
        },
        error: (error) => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to save the event. Please verify the details and try again.';
        }
      });
  }

  cancel(): void {
    this.router.navigate(['/academics/academic-calendar']);
  }

  isInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && control.touched;
  }

  trackBySession(index: number, session: any): number {
    return session.id ?? index;
  }

  get selectedEventTypeLabel(): string {
    return this.eventTypes.find(
      type => type.value === this.selectedEventType
    )?.label ?? this.selectedEventType;
  }
}
