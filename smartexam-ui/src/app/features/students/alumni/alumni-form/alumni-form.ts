import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import {
  Alumni,
  AlumniRequest
} from '../alumni.model';

import { AlumniService } from '../alumni.service';

// Existing Student module
import { Student } from '../../student.model';
import { StudentService } from '../../student.service';

@Component({
  selector: 'app-alumni-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './alumni-form.html',
  styleUrl: './alumni-form.scss'
})
export class AlumniForm implements OnInit {

  private readonly alumniService = inject(AlumniService);
  private readonly studentService = inject(StudentService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  // =====================================================
  // MODE
  // =====================================================

  isEditMode = false;
  alumniId: number | null = null;

  // =====================================================
  // STATE
  // =====================================================

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  // =====================================================
  // STUDENTS
  // =====================================================

  students: Student[] = [];
  filteredStudents: Student[] = [];

  studentSearch = '';

  // =====================================================
  // FORM
  // =====================================================

  form: AlumniRequest = {
    studentId: 0,
    leavingDate: '',
    graduationYear: undefined,
    lastClassName: '',
    lastAcademicSession: '',
    higherEducation: '',
    currentOrganization: '',
    currentDesignation: '',
    currentCity: '',
    currentCountry: '',
    remarks: ''
  };

  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.alumniId = Number(id);
      this.isEditMode = true;
    }

    this.loadStudents();

    if (this.isEditMode && this.alumniId) {
      this.loadAlumni(this.alumniId);
    }
  }

  // =====================================================
  // LOAD STUDENTS
  // =====================================================

  loadStudents(): void {

    this.loading = true;
    this.errorMessage = '';

    this.studentService.getStudents(0, 100).subscribe({
      next: response => {

        this.students = (response.content ?? [])
          .filter(student => student.active);

        this.filteredStudents = [...this.students];

        this.loading = false;

        /*
         * When editing an alumni record, the selected student
         * may not be available on the first page.
         *
         * We therefore load the selected student separately
         * when required.
         */
        if (
          this.isEditMode &&
          this.form.studentId &&
          !this.students.some(
            student => student.id === this.form.studentId
          )
        ) {
          this.loadSelectedStudent(this.form.studentId);
        }

        this.cdr.detectChanges();
      },

      error: error => {

        this.loading = false;

        this.errorMessage =
          error?.error?.message ||
          'Unable to load students.';

        this.cdr.detectChanges();
      }
    });
  }

  // =====================================================
  // LOAD SELECTED STUDENT
  // =====================================================

  private loadSelectedStudent(studentId: number): void {

    this.studentService.getStudentById(studentId).subscribe({
      next: student => {

        if (
          student &&
          !this.students.some(
            existing => existing.id === student.id
          )
        ) {
          this.students = [
            student,
            ...this.students
          ];

          this.applyStudentFilter();
        }

        this.cdr.detectChanges();
      },

      error: () => {
        // The alumni record can still be loaded.
      }
    });
  }

  // =====================================================
  // LOAD ALUMNI
  // =====================================================

  loadAlumni(id: number): void {

    this.loading = true;
    this.errorMessage = '';

    this.alumniService.getById(id).subscribe({
      next: alumni => {

        this.form = {
          studentId: alumni.studentId,
          leavingDate: alumni.leavingDate ?? '',
          graduationYear: alumni.graduationYear,
          lastClassName: alumni.lastClassName ?? '',
          lastAcademicSession:
            alumni.lastAcademicSession ?? '',
          higherEducation:
            alumni.higherEducation ?? '',
          currentOrganization:
            alumni.currentOrganization ?? '',
          currentDesignation:
            alumni.currentDesignation ?? '',
          currentCity:
            alumni.currentCity ?? '',
          currentCountry:
            alumni.currentCountry ?? '',
          remarks:
            alumni.remarks ?? ''
        };

        this.loading = false;

        /*
         * If students have already been loaded and the
         * selected student isn't available, load it.
         */
        if (
          this.form.studentId &&
          !this.students.some(
            student => student.id === this.form.studentId
          )
        ) {
          this.loadSelectedStudent(this.form.studentId);
        }

        this.cdr.detectChanges();
      },

      error: error => {

        this.loading = false;

        this.errorMessage =
          error?.error?.message ||
          'Unable to load alumni record.';

        this.cdr.detectChanges();
      }
    });
  }

  // =====================================================
  // STUDENT SEARCH
  // =====================================================

  onStudentSearchChange(): void {
    this.applyStudentFilter();
  }

  private applyStudentFilter(): void {

    const search = this.studentSearch
      .trim()
      .toLowerCase();

    if (!search) {
      this.filteredStudents = [...this.students];
      return;
    }

    this.filteredStudents = this.students.filter(student => {

      const name = [
        student.firstName,
        student.lastName
      ]
        .filter(value => !!value)
        .join(' ')
        .toLowerCase();

      const studentCode =
        student.studentCode?.toLowerCase() ?? '';

      const admissionNo =
        student.admissionNo?.toLowerCase() ?? '';

      const mobile =
        student.mobile?.toLowerCase() ?? '';

      return (
        name.includes(search) ||
        studentCode.includes(search) ||
        admissionNo.includes(search) ||
        mobile.includes(search)
      );
    });
  }

  // =====================================================
  // STUDENT NAME
  // =====================================================

  getStudentName(student: Student): string {

    return [
      student.firstName,
      student.lastName
    ]
      .filter(value => !!value)
      .join(' ');
  }

  // =====================================================
  // SELECTED STUDENT
  // =====================================================

  getSelectedStudent(): Student | undefined {

    return this.students.find(
      student => student.id === this.form.studentId
    );
  }

  // =====================================================
  // SUBMIT
  // =====================================================

  submit(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.form.studentId || this.form.studentId <= 0) {

      this.errorMessage =
        'Please select a student.';

      return;
    }

    this.saving = true;

    const request: AlumniRequest = {
      studentId: this.form.studentId,
      leavingDate:
        this.form.leavingDate || undefined,
      graduationYear:
        this.form.graduationYear || undefined,
      lastClassName:
        this.form.lastClassName?.trim() || undefined,
      lastAcademicSession:
        this.form.lastAcademicSession?.trim() || undefined,
      higherEducation:
        this.form.higherEducation?.trim() || undefined,
      currentOrganization:
        this.form.currentOrganization?.trim() || undefined,
      currentDesignation:
        this.form.currentDesignation?.trim() || undefined,
      currentCity:
        this.form.currentCity?.trim() || undefined,
      currentCountry:
        this.form.currentCountry?.trim() || undefined,
      remarks:
        this.form.remarks?.trim() || undefined
    };

    if (this.isEditMode && this.alumniId) {

      this.alumniService
        .update(this.alumniId, request)
        .subscribe({

          next: () => {

            this.saving = false;

            this.successMessage =
              'Alumni record updated successfully.';

            this.cdr.detectChanges();

            setTimeout(() => {
              this.router.navigate([
                '/students/alumni'
              ]);
            }, 800);
          },

          error: error => {

            this.saving = false;

            this.errorMessage =
              error?.error?.message ||
              'Unable to update alumni record.';

            this.cdr.detectChanges();
          }
        });

      return;
    }

    this.alumniService
      .create(request)
      .subscribe({

        next: () => {

          this.saving = false;

          this.successMessage =
            'Alumni record created successfully.';

          this.cdr.detectChanges();

          setTimeout(() => {
            this.router.navigate([
              '/students/alumni'
            ]);
          }, 800);
        },

        error: error => {

          this.saving = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to create alumni record.';

          this.cdr.detectChanges();
        }
      });
  }

  // =====================================================
  // CANCEL
  // =====================================================

  cancel(): void {

    this.router.navigate([
      '/students/alumni'
    ]);
  }
}
