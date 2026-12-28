import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';

import {
  environment
} from '../../../../../../environments/environment';

import {
  Exam,
  ExamSubject,
  ExamSubjectRequest
} from '../../models/exam-subject.model';

import { Subject } from '../../../subject/models/subject.model';

import { ExamSubjectService } from '../../services/exam-subject.service';

import { SubjectService } from '../../../subject/services/subject.service';

@Component({
  selector: 'app-exam-subject-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './exam-subject-list.html',
  styleUrl: './exam-subject-list.css'
})
export class ExamSubjectListComponent implements OnInit {

  private readonly http = inject(HttpClient);

  private readonly examSubjectService =
    inject(ExamSubjectService);

  private readonly subjectService =
    inject(SubjectService);

  private readonly cdr =
    inject(ChangeDetectorRef);

  private readonly examUrl =
    `${environment.apiUrl}/api/v1/exams`;

  // Follow the current SubjectComponent convention.
  // Replace this with the authenticated organization context
  // when that integration is available.
  readonly organizationId = 1;

  exams: Exam[] = [];
  subjects: Subject[] = [];
  schedules: ExamSubject[] = [];

  loading = false;
  saving = false;
  showForm = false;

  editingId: number | null = null;

  searchText = '';

  errorMessage = '';
  successMessage = '';

  form: ExamSubjectRequest = this.emptyForm();

  ngOnInit(): void {
    this.loadInitialData();
  }

  private emptyForm(): ExamSubjectRequest {
    return {
      organizationId: this.organizationId,
      examId: 0,
      subjectId: 0,
      examDate: '',
      startTime: '',
      endTime: '',
      maximumMarks: 100,
      passingMarks: 35,
      remarks: ''
    };
  }

  // ---------------------------------------------------------
  // INITIAL DATA
  // ---------------------------------------------------------

  loadInitialData(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<Exam[]>(this.examUrl).subscribe({
      next: exams => {
        this.exams = (exams ?? [])
          .filter(exam =>
            exam.organizationId === this.organizationId &&
            exam.active
          );

        this.loadSubjects();
      },
      error: error => {
        this.loading = false;
        this.errorMessage =
          error?.error?.message ||
          'Unable to load examinations.';

        this.cdr.detectChanges();
      }
    });
  }

  private loadSubjects(): void {
    this.subjectService.getSubjects().subscribe({
      next: subjects => {
        this.subjects = (subjects ?? [])
          .filter(subject =>
            subject.organizationId === this.organizationId &&
            subject.active
          );

        this.loadSchedules();
      },
      error: error => {
        this.loading = false;
        this.errorMessage =
          error?.error?.message ||
          'Unable to load subjects.';

        this.cdr.detectChanges();
      }
    });
  }

  // ---------------------------------------------------------
  // LOAD SCHEDULES
  // ---------------------------------------------------------

  loadSchedules(): void {
    this.loading = true;

    this.examSubjectService.getAll().subscribe({
      next: schedules => {
        this.schedules = (schedules ?? [])
          .filter(schedule =>
            schedule.organizationId === this.organizationId
          )
          .sort((a, b) =>
            a.examDate.localeCompare(b.examDate)
          );

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        this.loading = false;
        this.errorMessage =
          error?.error?.message ||
          'Unable to load examination schedules.';

        this.cdr.detectChanges();
      }
    });
  }

  // ---------------------------------------------------------
  // FORM
  // ---------------------------------------------------------

  openCreateForm(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.errorMessage = '';
    this.successMessage = '';
    this.showForm = true;
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.form = this.emptyForm();
  }

  editSchedule(schedule: ExamSubject): void {
    this.editingId = schedule.id;

    this.form = {
      organizationId: schedule.organizationId,
      examId: schedule.examId,
      subjectId: schedule.subjectId,
      examDate: schedule.examDate,
      startTime: schedule.startTime ?? '',
      endTime: schedule.endTime ?? '',
      maximumMarks: schedule.maximumMarks,
      passingMarks: schedule.passingMarks,
      remarks: schedule.remarks ?? ''
    };

    this.errorMessage = '';
    this.successMessage = '';
    this.showForm = true;
  }

  // ---------------------------------------------------------
  // EXAM DATE VALIDATION
  // ---------------------------------------------------------

  get selectedExam(): Exam | undefined {
    return this.exams.find(
      exam => exam.id === Number(this.form.examId)
    );
  }

  get minimumExamDate(): string {
    return this.selectedExam?.startDate ?? '';
  }

  get maximumExamDate(): string {
    return this.selectedExam?.endDate ?? '';
  }

  // ---------------------------------------------------------
  // FORM VALIDATION
  // ---------------------------------------------------------

  private validateForm(): boolean {

    if (!this.form.examId || !this.form.subjectId) {
      this.errorMessage =
        'Please select an examination and subject.';
      return false;
    }

    if (!this.form.examDate) {
      this.errorMessage = 'Please select an examination date.';
      return false;
    }

    if (
      this.selectedExam &&
      (
        this.form.examDate < this.selectedExam.startDate ||
        this.form.examDate > this.selectedExam.endDate
      )
    ) {
      this.errorMessage =
        'Exam date must be within the examination date range.';
      return false;
    }

    if (
      this.form.startTime &&
      this.form.endTime &&
      this.form.startTime >= this.form.endTime
    ) {
      this.errorMessage =
        'End time must be later than start time.';
      return false;
    }

    if (
      this.form.maximumMarks <= 0 ||
      this.form.passingMarks < 0 ||
      this.form.passingMarks > this.form.maximumMarks
    ) {
      this.errorMessage =
        'Please enter valid maximum and passing marks.';
      return false;
    }

    return true;
  }

  // ---------------------------------------------------------
  // SAVE
  // ---------------------------------------------------------

  saveSchedule(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.validateForm()) {
      return;
    }

    this.saving = true;

    const request: ExamSubjectRequest = {
      ...this.form,
      organizationId: this.organizationId,
      examId: Number(this.form.examId),
      subjectId: Number(this.form.subjectId),
      maximumMarks: Number(this.form.maximumMarks),
      passingMarks: Number(this.form.passingMarks)
    };

    const operation = this.editingId
      ? this.examSubjectService.update(
          this.editingId,
          request
        )
      : this.examSubjectService.create(request);

    operation.subscribe({
      next: () => {
        this.saving = false;

        this.successMessage = this.editingId
          ? 'Examination schedule updated successfully.'
          : 'Examination schedule created successfully.';

        this.showForm = false;
        this.editingId = null;
        this.form = this.emptyForm();

        this.loadSchedules();
        this.cdr.detectChanges();
      },
      error: error => {
        this.saving = false;

        this.errorMessage =
          error?.error?.message ||
          error?.error?.detail ||
          error?.error?.error ||
          'Unable to save schedule. Please check for scheduling conflicts.';

        this.cdr.detectChanges();
      }
    });
  }

  // ---------------------------------------------------------
  // DELETE
  // ---------------------------------------------------------

  deleteSchedule(schedule: ExamSubject): void {

    if (!confirm('Are you sure you want to delete this schedule?')) {
      return;
    }

    this.examSubjectService.delete(schedule.id).subscribe({
      next: () => {
        this.successMessage =
          'Examination schedule deleted successfully.';

        this.loadSchedules();
      },
      error: error => {
        this.errorMessage =
          error?.error?.message ||
          'Unable to delete examination schedule.';

        this.cdr.detectChanges();
      }
    });
  }

  // ---------------------------------------------------------
  // DISPLAY HELPERS
  // ---------------------------------------------------------

  getExamName(examId: number): string {
    return this.exams.find(
      exam => exam.id === examId
    )?.name ?? `Exam #${examId}`;
  }

  getClassName(examId: number): string {
    const exam = this.exams.find(
      item => item.id === examId
    );

    return [
      exam?.classRoomName,
      exam?.sectionName
    ].filter(Boolean).join(' / ') || '—';
  }

  getSubjectName(subjectId: number): string {
    return this.subjects.find(
      subject => subject.id === subjectId
    )?.name ?? `Subject #${subjectId}`;
  }

  get filteredSchedules(): ExamSubject[] {
    const keyword = this.searchText.trim().toLowerCase();

    if (!keyword) {
      return this.schedules;
    }

    return this.schedules.filter(schedule => {
      const exam = this.getExamName(schedule.examId).toLowerCase();
      const subject = this.getSubjectName(schedule.subjectId).toLowerCase();
      const className = this.getClassName(schedule.examId).toLowerCase();

      return (
        exam.includes(keyword) ||
        subject.includes(keyword) ||
        className.includes(keyword) ||
        schedule.examDate.includes(keyword)
      );
    });
  }

  refresh(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.loadSchedules();
  }
}
