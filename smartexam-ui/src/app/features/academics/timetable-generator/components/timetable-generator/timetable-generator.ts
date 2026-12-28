import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Router } from '@angular/router';

import { AcademicSession } from '../../../../institution/academic-session/academic-session.model';
import { AcademicSessionService } from '../../../../institution/academic-session/academic-session.service';

import { TimetableGeneratorService } from '../../services/timetable-generator.service';
import {
  GeneratedTimetableSlot,
  TimetableGenerationRequest,
  TimetableGenerationResponse
} from '../../models/timetable-generation.model';

@Component({
  selector: 'app-timetable-generator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './timetable-generator.html',
  styleUrl: './timetable-generator.css'
})
export class TimetableGeneratorComponent implements OnInit {

  private readonly academicSessionService =
    inject(AcademicSessionService);

  private readonly generatorService =
    inject(TimetableGeneratorService);
    private readonly cdr = inject(ChangeDetectorRef);

  academicSessions: AcademicSession[] = [];

  selectedAcademicSessionId: number | null = null;

  result: TimetableGenerationResponse | null = null;
  private readonly router = inject(Router);

  loadingSessions = false;
  generating = false;
  publishing = false;

  errorMessage = '';
  successMessage = '';
  // Pagination
  currentPage = 1;
  pageSize = 5;

  readonly Math = Math;

  get totalPages(): number {
    return Math.ceil((this.result?.slots?.length ?? 0) / this.pageSize);
  }

  get paginatedSlots() {
    const slots = this.result?.slots ?? [];
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return slots.slice(startIndex, startIndex + this.pageSize);
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  ngOnInit(): void {
    this.loadAcademicSessions();
  }

  loadAcademicSessions(): void {
    console.log('Loading academic sessions...');

    this.loadingSessions = true;
    this.errorMessage = '';

    this.academicSessionService.getAcademicSessions()
      .subscribe({
        next: (sessions) => {
          console.log('Academic sessions received:', sessions);
          this.cdr.detectChanges();

          this.academicSessions = sessions ?? [];

          const currentSession = this.academicSessions.find(
            session => session.currentSession
          );

          this.selectedAcademicSessionId =
            currentSession?.id ??
            this.academicSessions[0]?.id ??
            null;
          this.cdr.detectChanges();
          this.loadingSessions = false;

          console.log(
            'Selected academic session:',
            this.selectedAcademicSessionId
          );
        },
        error: (error) => {
          console.error('Academic session API error:', error);

          this.loadingSessions = false;
          this.cdr.detectChanges();
          this.errorMessage =
            error?.error?.message ||
            'Unable to load academic sessions.';
        }
      });
  }

  generatePreview(): void {
    if (!this.selectedAcademicSessionId) {
      this.errorMessage = 'Please select an academic session.';
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.result = null;
    this.generating = true;

    const request: TimetableGenerationRequest = {
      academicSessionId: this.selectedAcademicSessionId
    };

    this.generatorService.generatePreview(request)
      .pipe(
        finalize(() => {
          this.generating = false;
          this.cdr.detectChanges();

          console.log('Preview request completed');
        })
      )
      .subscribe({
        next: (response) => {
          console.log('Preview response:', response);

          this.result = response;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Preview error:', error);

          this.errorMessage =
            error?.error?.message ||
            'Unable to generate timetable preview.';

          this.cdr.detectChanges();
        }
      });
  }

  publishTimetable(): void {
    if (!this.selectedAcademicSessionId || !this.result) {
      return;
    }

    if (this.result.unscheduledPeriods > 0) {
      this.errorMessage =
        'Cannot publish. Some required periods are still unscheduled.';
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to publish this timetable?'
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.publishing = true;

    const request: TimetableGenerationRequest = {
      academicSessionId: this.selectedAcademicSessionId
    };

    this.generatorService.publishTimetable(request)
      .pipe(
        finalize(() => {
          this.publishing = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          console.log('Timetable published:', response);

          this.result = response;
          this.successMessage = 'Timetable published successfully!';

          this.cdr.detectChanges();

          // Navigate to the published timetable
          this.router.navigate(['/academics/class-timetable']);
        },

        error: (error) => {
          console.error('Timetable publishing failed:', error);

          this.errorMessage =
            error?.error?.message ||
            'Unable to publish timetable. Please try again.';

          this.cdr.detectChanges();
        }
      });
  }

  onSessionChange(): void {
    this.result = null;
    this.errorMessage = '';
    this.successMessage = '';
  }

  trackBySlot(index: number, slot: GeneratedTimetableSlot): string {
    return `${slot.assignmentId}-${slot.dayOfWeek}-${slot.startTime}-${index}`;
  }
}
