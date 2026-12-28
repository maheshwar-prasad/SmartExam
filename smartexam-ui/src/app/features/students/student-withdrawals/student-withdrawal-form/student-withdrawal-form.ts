import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import {
  FormsModule
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  Student
} from '../../student.model';

import {
  StudentService
} from '../../student.service';

import {
  StudentWithdrawal,
  StudentWithdrawalRequest
} from '../student-withdrawal.model';

import {
  StudentWithdrawalService
} from '../student-withdrawal.service';


@Component({
  selector: 'app-student-withdrawal-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './student-withdrawal-form.html',
  styleUrl: './student-withdrawal-form.scss'
})
export class StudentWithdrawalForm implements OnInit {

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly studentService =
    inject(StudentService);

  private readonly withdrawalService =
    inject(StudentWithdrawalService);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // =====================================================
  // MODE
  // =====================================================

  isEditMode = false;

  withdrawalId: number | null = null;


  // =====================================================
  // STATE
  // =====================================================

  loading = false;

  loadingStudents = false;

  saving = false;

  errorMessage = '';

  successMessage = '';


  // =====================================================
  // STUDENTS
  // =====================================================

  students: Student[] = [];

  filteredStudents: Student[] = [];

  studentSearch = '';

  selectedStudent: Student | null = null;


  // =====================================================
  // FORM
  // =====================================================

  form: StudentWithdrawalRequest = {

    studentId: 0,

    withdrawalDate:
      this.getToday(),

    reason: '',

    remarks: '',

    lastClassName: '',

    lastAcademicSession: ''
  };


  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {

    const id =
      this.route.snapshot.paramMap.get('id');

    if (id) {

      const parsedId =
        Number(id);

      if (
        Number.isNaN(parsedId) ||
        parsedId <= 0
      ) {

        this.errorMessage =
          'Invalid withdrawal ID.';

        return;
      }

      this.isEditMode = true;

      this.withdrawalId = parsedId;

    }

    this.loadStudents();

  }


  // =====================================================
  // LOAD STUDENTS
  // =====================================================

  private loadStudents(): void {

    this.loadingStudents = true;

    this.errorMessage = '';

    /*
     * Load the first 100 active students.
     *
     * For edit mode, if the selected student is not
     * included in this page, getStudentById() will be
     * called separately.
     */

    this.studentService
      .getStudents(0, 100)
      .subscribe({

        next: response => {

          this.students =
            (response.content ?? [])
              .filter(student =>
                student.active
              );

          this.filteredStudents =
            [...this.students];

          this.loadingStudents = false;

          if (this.isEditMode) {

            this.loadWithdrawal();

          } else {

            this.cdr.detectChanges();

          }
        },

        error: error => {

          this.loadingStudents = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load students.';

          this.cdr.detectChanges();
        }
      });
  }


  // =====================================================
  // LOAD WITHDRAWAL
  // =====================================================

  private loadWithdrawal(): void {

    if (!this.withdrawalId) {
      return;
    }

    this.loading = true;

    this.withdrawalService
      .getById(this.withdrawalId)
      .subscribe({

        next: withdrawal => {

          this.form = {

            studentId:
              withdrawal.studentId,

            withdrawalDate:
              withdrawal.withdrawalDate,

            reason:
              withdrawal.reason ?? '',

            remarks:
              withdrawal.remarks ?? '',

            lastClassName:
              withdrawal.lastClassName ?? '',

            lastAcademicSession:
              withdrawal.lastAcademicSession ?? ''
          };

          const student =
            this.students.find(
              item =>
                item.id ===
                withdrawal.studentId
            );

          if (student) {

            this.selectedStudent =
              student;

            this.studentSearch =
              this.getStudentDisplayName(
                student
              );

          } else {

            this.loadSelectedStudent(
              withdrawal.studentId
            );
          }

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: error => {

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load withdrawal record.';

          this.cdr.detectChanges();
        }
      });
  }


  // =====================================================
  // LOAD SELECTED STUDENT
  // =====================================================

  private loadSelectedStudent(
    studentId: number
  ): void {

    this.studentService
      .getStudentById(studentId)
      .subscribe({

        next: student => {

          this.selectedStudent =
            student;

          this.studentSearch =
            this.getStudentDisplayName(
              student
            );

          /*
           * Add the selected student to the list if
           * it was not present in the first page.
           */

          const exists =
            this.students.some(
              item =>
                item.id === student.id
            );

          if (!exists) {

            this.students = [
              student,
              ...this.students
            ];

            this.filteredStudents = [
              student,
              ...this.filteredStudents
            ];
          }

          this.cdr.detectChanges();
        },

        error: () => {

          this.errorMessage =
            'Unable to load the selected student.';

          this.cdr.detectChanges();
        }
      });
  }


  // =====================================================
  // STUDENT SEARCH
  // =====================================================

  onStudentSearch(): void {

    const search =
      this.studentSearch
        .trim()
        .toLowerCase();

    if (!search) {

      this.filteredStudents =
        [...this.students];

      return;
    }

    this.filteredStudents =
      this.students.filter(student => {

        const name =
          this.getStudentDisplayName(
            student
          ).toLowerCase();

        const code =
          (
            student.studentCode ?? ''
          ).toLowerCase();

        const admissionNo =
          (
            student.admissionNo ?? ''
          ).toLowerCase();

        const mobile =
          (
            student.mobile ?? ''
          ).toLowerCase();

        return (
          name.includes(search) ||
          code.includes(search) ||
          admissionNo.includes(search) ||
          mobile.includes(search)
        );
      });
  }


  // =====================================================
  // SELECT STUDENT
  // =====================================================

  selectStudent(
    student: Student
  ): void {

    /*
     * Student association is immutable during edit.
     */

    if (this.isEditMode) {
      return;
    }

    this.selectedStudent =
      student;

    this.form.studentId =
      student.id;

    this.studentSearch =
      this.getStudentDisplayName(
        student
      );

    /*
     * The student's current class/session can be
     * displayed in the form but the withdrawal request
     * still sends only the fields supported by backend.
     */

    this.cdr.detectChanges();
  }


  // =====================================================
  // CLEAR STUDENT
  // =====================================================

  clearStudent(): void {

    if (this.isEditMode) {
      return;
    }

    this.selectedStudent = null;

    this.form.studentId = 0;

    this.studentSearch = '';

    this.filteredStudents =
      [...this.students];

  }


  // =====================================================
  // SUBMIT
  // =====================================================

  submit(): void {

    this.errorMessage = '';

    this.successMessage = '';


    // ---------------------------------------------------
    // Student validation
    // ---------------------------------------------------

    if (
      !this.form.studentId ||
      this.form.studentId <= 0
    ) {

      this.errorMessage =
        'Please select a student.';

      return;
    }


    // ---------------------------------------------------
    // Date validation
    // ---------------------------------------------------

    if (
      !this.form.withdrawalDate
    ) {

      this.errorMessage =
        'Please select the withdrawal date.';

      return;
    }


    // ---------------------------------------------------
    // Reason validation
    // ---------------------------------------------------

    if (
      !this.form.reason ||
      !this.form.reason.trim()
    ) {

      this.errorMessage =
        'Please enter the withdrawal reason.';

      return;
    }


    // ---------------------------------------------------
    // Prevent duplicate submission
    // ---------------------------------------------------

    if (this.saving) {
      return;
    }

    this.saving = true;


    // ---------------------------------------------------
    // Prepare request
    // ---------------------------------------------------

    const request:
      StudentWithdrawalRequest = {

      studentId:
        this.form.studentId,

      withdrawalDate:
        this.form.withdrawalDate,

      reason:
        this.form.reason.trim(),

      remarks:
        this.form.remarks?.trim() || '',

      lastClassName:
        this.form.lastClassName?.trim() || '',

      lastAcademicSession:
        this.form.lastAcademicSession?.trim() || ''
    };


    // ===================================================
    // UPDATE
    // ===================================================

    if (
      this.isEditMode &&
      this.withdrawalId
    ) {

      this.withdrawalService
        .update(
          this.withdrawalId,
          request
        )
        .subscribe({

          next: () => {

            this.saving = false;

            this.successMessage =
              'Withdrawal record updated successfully.';

            this.cdr.detectChanges();

            setTimeout(() => {

              this.router.navigate([
                '/students/withdrawn',
                this.withdrawalId
              ]);

            }, 700);
          },

          error: error => {

            this.saving = false;

            this.errorMessage =
              error?.error?.message ||
              'Unable to update withdrawal record.';

            this.cdr.detectChanges();
          }
        });

      return;
    }


    // ===================================================
    // CREATE
    // ===================================================

    this.withdrawalService
      .create(request)
      .subscribe({

        next: response => {

          this.saving = false;

          this.successMessage =
            'Student withdrawal created successfully.';

          this.cdr.detectChanges();

          setTimeout(() => {

            if (response?.id) {

              this.router.navigate([
                '/students/withdrawn',
                response.id
              ]);

            } else {

              this.router.navigate([
                '/students/withdrawn'
              ]);

            }

          }, 700);
        },

        error: error => {

          this.saving = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to create withdrawal record.';

          this.cdr.detectChanges();
        }
      });
  }


  // =====================================================
  // CANCEL
  // =====================================================

  cancel(): void {

    if (this.saving) {
      return;
    }

    this.router.navigate([
      '/students/withdrawn'
    ]);
  }


  // =====================================================
  // STUDENT DISPLAY NAME
  // =====================================================

  getStudentDisplayName(
    student: Student
  ): string {

    return (
      `${student.firstName ?? ''} ` +
      `${student.lastName ?? ''}`
    ).trim();
  }


  // =====================================================
  // STUDENT DETAILS
  // =====================================================

  getStudentSecondaryText(
    student: Student
  ): string {

    const values: string[] = [];

    if (student.studentCode) {

      values.push(
        student.studentCode
      );
    }

    if (student.admissionNo) {

      values.push(
        student.admissionNo
      );
    }

    if (student.mobile) {

      values.push(
        student.mobile
      );
    }

    return values.join(' • ');
  }


  // =====================================================
  // INITIALS
  // =====================================================

  getInitials(
    student: Student
  ): string {

    const name =
      this.getStudentDisplayName(
        student
      );

    if (!name) {
      return 'ST';
    }

    const parts =
      name
        .split(/\s+/)
        .filter(Boolean);

    if (parts.length === 1) {

      return parts[0]
        .substring(0, 2)
        .toUpperCase();
    }

    return (
      parts[0].charAt(0) +
      parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  }


  // =====================================================
  // TODAY
  // =====================================================

  private getToday(): string {

    const date =
      new Date();

    const year =
      date.getFullYear();

    const month =
      String(
        date.getMonth() + 1
      ).padStart(2, '0');

    const day =
      String(
        date.getDate()
      ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }


  // =====================================================
  // PAGE TITLE
  // =====================================================

  get pageTitle(): string {

    return this.isEditMode
      ? 'Edit Withdrawal'
      : 'Add Withdrawal';
  }


  get pageDescription(): string {

    return this.isEditMode
      ? 'Update the withdrawal details for this student.'
      : 'Record a student withdrawal from the institution.';
  }


  // =====================================================
  // TRACK BY
  // =====================================================

  trackByStudentId(
    _index: number,
    student: Student
  ): number {

    return student.id;
  }
}
