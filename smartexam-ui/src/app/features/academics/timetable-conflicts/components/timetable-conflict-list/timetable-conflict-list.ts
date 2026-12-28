import { AcademicSession } from '../../../../institution/academic-session/academic-session.model';
import { AcademicSessionService } from '../../../../institution/academic-session/academic-session.service';
import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize, forkJoin } from 'rxjs';
import { Router } from '@angular/router';
import {
  TimetableConflict,
  TimetableConflictSummary,
  TimetableConflictType
} from '../../models/timetable-conflict.model';

import {
  TimetableConflictService
} from '../../services/timetable-conflict.service';

@Component({
  selector: 'app-timetable-conflict-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './timetable-conflict-list.html',
  styleUrl: './timetable-conflict-list.css'
})
export class TimetableConflictListComponent implements OnInit {

  private readonly conflictService =
    inject(TimetableConflictService);

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly academicSessionService =
    inject(AcademicSessionService);
  private readonly router = inject(Router);

  conflicts: TimetableConflict[] = [];
  filteredConflicts: TimetableConflict[] = [];
  academicSessions: AcademicSession[] = [];

  selectedConflict: TimetableConflict | null = null;

  loadingSessions = false;

  summary: TimetableConflictSummary = {
    totalConflicts: 0,
    teacherConflicts: 0,
    classSectionConflicts: 0,
    roomConflicts: 0
  };

  loading = false;
  errorMessage = '';

  selectedAcademicSessionId: number | null = null;

  selectedConflictType:
    | 'ALL'
    | TimetableConflictType = 'ALL';

  searchText = '';

  readonly conflictTypes = [
    { label: 'All Conflicts', value: 'ALL' },
    { label: 'Teacher Conflicts', value: 'TEACHER' },
    { label: 'Class / Section Conflicts', value: 'CLASS_SECTION' },
    { label: 'Room Conflicts', value: 'ROOM' }
  ];

  ngOnInit(): void {
    this.loadAcademicSessions();
  }

  loadAcademicSessions(): void {
    this.loadingSessions = true;

    this.academicSessionService.getAcademicSessions()
      .pipe(
        finalize(() => {
          this.loadingSessions = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (sessions) => {
          this.academicSessions = (sessions ?? [])
            .filter(session => session.active);

          const currentSession = this.academicSessions.find(
            session => session.currentSession
          );

          this.selectedAcademicSessionId =
            currentSession?.id ??
            this.academicSessions[0]?.id ??
            null;

          this.loadConflicts();
        },

        error: (error) => {
          console.error('Unable to load academic sessions', error);
          this.errorMessage =
            'Unable to load academic sessions. Please refresh.';
        }
      });
  }

  loadConflicts(): void {

    this.loading = true;
    this.errorMessage = '';

    const sessionId =
      this.selectedAcademicSessionId || undefined;

    forkJoin({
      conflicts: this.conflictService.getConflicts(sessionId),
      summary: this.conflictService.getConflictSummary(sessionId)
    })
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {

          this.conflicts = response.conflicts ?? [];
          this.summary = response.summary;

          this.applyFilters();
        },

        error: (error: HttpErrorResponse) => {

          console.error(
            'Unable to load timetable conflicts',
            error
          );

          this.conflicts = [];
          this.filteredConflicts = [];

          this.errorMessage =
            error.error?.message ??
            'Unable to load timetable conflicts.';
        }
      });
  }

  applyFilters(): void {

    const search =
      this.searchText.trim().toLowerCase();

    this.filteredConflicts = this.conflicts.filter(
      conflict => {

        const matchesType =
          this.selectedConflictType === 'ALL' ||
          conflict.conflictType === this.selectedConflictType;

        const searchableText = [
          conflict.firstTeacherName,
          conflict.secondTeacherName,
          conflict.firstSubjectName,
          conflict.secondSubjectName,
          conflict.firstClassName,
          conflict.secondClassName,
          conflict.firstSectionName,
          conflict.secondSectionName,
          conflict.firstRoomNumber,
          conflict.secondRoomNumber,
          conflict.description
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        const matchesSearch =
          !search || searchableText.includes(search);

        return matchesType && matchesSearch;
      }
    );
  }

  onSessionChange(): void {
    this.loadConflicts();
  }

  clearFilters(): void {

    this.searchText = '';
    this.selectedConflictType = 'ALL';
    this.selectedAcademicSessionId = null;

    this.loadConflicts();
  }

  refresh(): void {
    this.loadConflicts();
  }

  getConflictLabel(type: string): string {

    switch (type) {
      case 'TEACHER':
        return 'Teacher Conflict';

      case 'CLASS_SECTION':
        return 'Class / Section Conflict';

      case 'ROOM':
        return 'Room Conflict';

      default:
        return type;
    }
  }

  formatTime(time: string): string {

    if (!time) {
      return '-';
    }

    return time.substring(0, 5);
  }

  trackByConflict(
    index: number,
    conflict: TimetableConflict
  ): string {

    return [
      conflict.conflictType,
      conflict.firstTimetableId,
      conflict.secondTimetableId
    ].join('-');
  }
  openDetails(conflict: TimetableConflict): void {
    this.selectedConflict = conflict;
  }

  closeDetails(): void {
    this.selectedConflict = null;
  }

  editFirstTimetable(): void {
    const id = this.selectedConflict?.firstTimetableId;

    if (!id) {
      return;
    }

    this.closeDetails();

    this.router.navigate([
      '/academics/class-timetable/edit',
      id
    ]);
  }

  editSecondTimetable(): void {
    const id = this.selectedConflict?.secondTimetableId;

    if (!id) {
      return;
    }

    this.closeDetails();

    this.router.navigate([
      '/academics/class-timetable/edit',
      id
    ]);
  }
}
