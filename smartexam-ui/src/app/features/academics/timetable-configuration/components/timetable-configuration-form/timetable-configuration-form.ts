
import {
  Component,
  OnInit, ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AcademicSession } from
  '../../../../institution/academic-session/academic-session.model';

import { AcademicSessionService } from
  '../../../../institution/academic-session/academic-session.service';

import { TeacherSubjectAssignment } from
  '../../../../staff/teacher-subject-assignment/models/teacher-subject-assignment.model';

import { TeacherSubjectAssignmentService } from
  '../../../../staff/teacher-subject-assignment/services/teacher-subject-assignment.service';

import { TimetableConfigurationService } from
  '../../services/timetable-configuration.service';

import {
  DayOfWeek,
  TimetableBreakRequest,
  TimetableConfigurationRequest,
  TimetableConfigurationResponse,
  TimetableSubjectRequirementRequest
} from '../../models/timetable-configuration.model';

interface SubjectRequirementForm {
  teacherSubjectAssignmentId: number | null;
  periodsPerWeek: number;
}

@Component({
  selector: 'app-timetable-configuration-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './timetable-configuration-form.html',
  styleUrl: './timetable-configuration-form.css'
})
export class TimetableConfigurationFormComponent
  implements OnInit {

  private readonly sessionService =
    inject(AcademicSessionService);

  private readonly assignmentService =
    inject(TeacherSubjectAssignmentService);

  private readonly configurationService =
    inject(TimetableConfigurationService);
    private readonly cdr = inject(ChangeDetectorRef);

  // =====================================================
  // MASTER DATA
  // =====================================================

  academicSessions: AcademicSession[] = [];

  assignments: TeacherSubjectAssignment[] = [];

  filteredAssignments: TeacherSubjectAssignment[] = [];

  // =====================================================
  // FORM STATE
  // =====================================================

  selectedAcademicSessionId: number | null = null;

  schoolStartTime = '08:00';

  schoolEndTime = '14:00';

  periodDurationMinutes = 40;

  maxPeriodsPerDay = 7;

  active = true;

  workingDays: DayOfWeek[] = [
    'MONDAY',
    'TUESDAY',
    'WEDNESDAY',
    'THURSDAY',
    'FRIDAY',
    'SATURDAY'
  ];

  readonly days: {
    value: DayOfWeek;
    label: string;
  }[] = [
    { value: 'MONDAY', label: 'Monday' },
    { value: 'TUESDAY', label: 'Tuesday' },
    { value: 'WEDNESDAY', label: 'Wednesday' },
    { value: 'THURSDAY', label: 'Thursday' },
    { value: 'FRIDAY', label: 'Friday' },
    { value: 'SATURDAY', label: 'Saturday' },
    { value: 'SUNDAY', label: 'Sunday' }
  ];

  breaks: TimetableBreakRequest[] = [
    {
      breakName: 'Short Break',
      startTime: '10:00',
      endTime: '10:20',
      displayOrder: 1
    },
    {
      breakName: 'Lunch Break',
      startTime: '12:00',
      endTime: '12:30',
      displayOrder: 2
    }
  ];

  subjectRequirements: SubjectRequirementForm[] = [];

  // =====================================================
  // UI STATE
  // =====================================================

  loading = false;

  saving = false;

  configurationExists = false;

  errorMessage = '';

  successMessage = '';

  // =====================================================
  // INITIALIZATION
  // =====================================================

  ngOnInit(): void {
    this.loadMasterData();
  }

  private loadMasterData(): void {

    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      sessions: this.sessionService.getAcademicSessions(),
      assignments: this.assignmentService.getAssignments()
    }).subscribe({

      next: result => {

        this.academicSessions = (result.sessions ?? [])
          .filter(session => session.active === true)
          .sort((a, b) => a.name.localeCompare(b.name));

        this.assignments = (result.assignments ?? [])
          .filter(assignment => assignment.active === true);

        this.loading = false;
        this.cdr.detectChanges();

        // Automatically select the current academic session.
        const currentSession = this.academicSessions.find(
          session => session.currentSession === true
        );

        if (currentSession) {
          this.selectedAcademicSessionId = currentSession.id;
          this.onAcademicSessionChange();
        }

      },

      error: error => {

        this.loading = false;
        this.cdr.detectChanges();

        this.errorMessage =
          error?.error?.message ??
          'Unable to load academic sessions and assignments.';

      }

    });

  }

  // =====================================================
  // ACADEMIC SESSION CHANGE
  // =====================================================

  onAcademicSessionChange(): void {

    this.errorMessage = '';
    this.successMessage = '';

    this.configurationExists = false;
    this.cdr.detectChanges();

    if (!this.selectedAcademicSessionId) {
      this.filteredAssignments = [];
      this.subjectRequirements = [];
      return;
    }

    this.filteredAssignments = this.assignments.filter(
      assignment =>
        Number(assignment.academicSessionId) ===
        Number(this.selectedAcademicSessionId)
    );

    this.subjectRequirements = [];

    this.configurationService
      .getByAcademicSession(this.selectedAcademicSessionId)
      .subscribe({

        next: configuration => {
          this.patchConfiguration(configuration);
        },

        error: error => {

          // A 404 means this session has no saved configuration.
          if (error.status === 404) {
            this.configurationExists = false;
            this.subjectRequirements = [];
            return;
          }

          this.errorMessage =
            error?.error?.message ??
            'Unable to load timetable configuration.';

        }

      });

  }

  // =====================================================
  // LOAD EXISTING CONFIGURATION
  // =====================================================

  private patchConfiguration(
    configuration: TimetableConfigurationResponse
  ): void {

    this.configurationExists = true;

    this.schoolStartTime =
      configuration.schoolStartTime.substring(0, 5);

    this.schoolEndTime =
      configuration.schoolEndTime.substring(0, 5);

    this.periodDurationMinutes =
      configuration.periodDurationMinutes;

    this.maxPeriodsPerDay =
      configuration.maxPeriodsPerDay;

    this.workingDays = [
      ...configuration.workingDays
    ];

    this.active = configuration.active;

    this.breaks = configuration.breaks.map(item => ({
      breakName: item.breakName,
      startTime: item.startTime.substring(0, 5),
      endTime: item.endTime.substring(0, 5),
      displayOrder: item.displayOrder
    }));

    this.subjectRequirements =
      configuration.subjectRequirements.map(item => ({
        teacherSubjectAssignmentId:
          item.teacherSubjectAssignmentId,
        periodsPerWeek: item.periodsPerWeek
      }));

  }

  // =====================================================
  // WORKING DAYS
  // =====================================================

  isDaySelected(day: DayOfWeek): boolean {
    return this.workingDays.includes(day);
  }

  toggleWorkingDay(day: DayOfWeek): void {

    if (this.isDaySelected(day)) {
      this.workingDays =
        this.workingDays.filter(item => item !== day);
    } else {
      this.workingDays = [...this.workingDays, day];
    }

  }

  // =====================================================
  // BREAK MANAGEMENT
  // =====================================================

  addBreak(): void {

    this.breaks.push({
      breakName: '',
      startTime: '',
      endTime: '',
      displayOrder: this.breaks.length + 1
    });

  }

  removeBreak(index: number): void {

    this.breaks.splice(index, 1);

    this.breaks = this.breaks.map((item, index) => ({
      ...item,
      displayOrder: index + 1
    }));

  }

  // =====================================================
  // SUBJECT REQUIREMENTS
  // =====================================================

  addSubjectRequirement(): void {

    this.subjectRequirements.push({
      teacherSubjectAssignmentId: null,
      periodsPerWeek: 1
    });

  }

  removeSubjectRequirement(index: number): void {
    this.subjectRequirements.splice(index, 1);
  }

  getAssignmentName(
    assignment: TeacherSubjectAssignment
  ): string {

    return [
      assignment.subjectName,
      assignment.teacherName,
      assignment.classRoomName,
      assignment.sectionName
    ]
      .filter(Boolean)
      .join(' | ');

  }

  // =====================================================
  // VALIDATION
  // =====================================================

  private validateForm(): boolean {

    if (!this.selectedAcademicSessionId) {
      this.errorMessage = 'Please select an academic session.';
      return false;
    }

    if (this.workingDays.length === 0) {
      this.errorMessage = 'Select at least one working day.';
      return false;
    }

    if (!this.schoolStartTime || !this.schoolEndTime) {
      this.errorMessage = 'Enter school start and end times.';
      return false;
    }

    if (this.schoolEndTime <= this.schoolStartTime) {
      this.errorMessage = 'School end time must be after start time.';
      return false;
    }

    if (
      this.periodDurationMinutes <= 0 ||
      this.maxPeriodsPerDay <= 0
    ) {
      this.errorMessage = 'Period duration and maximum periods must be positive.';
      return false;
    }

    for (const item of this.breaks) {

      if (
        !item.breakName.trim() ||
        !item.startTime ||
        !item.endTime
      ) {
        this.errorMessage = 'Complete all break details.';
        return false;
      }

      if (item.endTime <= item.startTime) {
        this.errorMessage =
          `End time must be after start time for ${item.breakName}.`;
        return false;
      }

    }

    const selectedIds = this.subjectRequirements
      .map(item => item.teacherSubjectAssignmentId)
      .filter((id): id is number => id !== null);

    if (selectedIds.length !== new Set(selectedIds).size) {
      this.errorMessage =
        'A teacher-subject assignment cannot be added more than once.';
      return false;
    }

    for (const item of this.subjectRequirements) {

      if (
        !item.teacherSubjectAssignmentId ||
        item.periodsPerWeek < 1
      ) {
        this.errorMessage =
          'Select an assignment and enter valid periods per week.';
        return false;
      }

      const exists = this.filteredAssignments.some(
        assignment =>
          assignment.id === item.teacherSubjectAssignmentId
      );

      if (!exists) {
        this.errorMessage =
          'One of the selected assignments is not valid for this session.';
        return false;
      }

    }

    return true;

  }

  // =====================================================
  // SAVE
  // =====================================================


  saveConfiguration(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.validateForm() || this.saving) {
      return;
    }

    const request: TimetableConfigurationRequest = {

      academicSessionId: this.selectedAcademicSessionId!,

      schoolStartTime: this.schoolStartTime + ':00',

      schoolEndTime: this.schoolEndTime + ':00',

      periodDurationMinutes: Number(this.periodDurationMinutes),

      maxPeriodsPerDay: Number(this.maxPeriodsPerDay),

      workingDays: [...this.workingDays],

      breaks: this.breaks.map(item => ({
        ...item,
        startTime: item.startTime + ':00',
        endTime: item.endTime + ':00'
      })),

      subjectRequirements: this.subjectRequirements.map(item => ({
        teacherSubjectAssignmentId: item.teacherSubjectAssignmentId!,
        periodsPerWeek: Number(item.periodsPerWeek)
      }))

    };

    this.saving = true;

    this.configurationService
      .saveConfiguration(request)
      .pipe(
        finalize(() => {
          this.saving = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: response => {

          this.configurationExists = true;

          this.successMessage =
            'Timetable configuration updated successfully.';

          this.patchConfiguration(response);
          this.cdr.detectChanges();
        },

        error: error => {

          this.errorMessage =
            error?.error?.message ??
            'Unable to save timetable configuration.';
            this.cdr.detectChanges();

        }

      });

  }


}
