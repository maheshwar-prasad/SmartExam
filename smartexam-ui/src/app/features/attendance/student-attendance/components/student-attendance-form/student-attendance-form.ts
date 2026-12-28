
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  FormsModule
} from '@angular/forms';

import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { StudentAttendanceService } from '../../../services/student-attendance.service';

import {
  AttendanceStatus,
  StudentAttendanceRequest
} from '../../../models/student-attendance.model';

import { StudentService } from '../../../../students/student.service';
import { Student } from '../../../../students/student.model';

import { StudentEnrollmentService } from '../../../../students/student-enrollment/student-enrollment.service';
import { StudentEnrollmentRecord } from '../../../../students/student-enrollment/student-enrollment.model';

import { TeacherSubjectAssignmentService } from '../../../../staff/teacher-subject-assignment/services/teacher-subject-assignment.service';
import { TeacherSubjectAssignment } from '../../../../staff/teacher-subject-assignment/models/teacher-subject-assignment.model';

@Component({
  selector: 'app-student-attendance-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  templateUrl: './student-attendance-form.html',
  styleUrl: './student-attendance-form.scss'
})
export class StudentAttendanceFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);

  private readonly attendanceService =
    inject(StudentAttendanceService);

  private readonly studentService =
    inject(StudentService);

  private readonly enrollmentService =
    inject(StudentEnrollmentService);

  private readonly assignmentService =
    inject(TeacherSubjectAssignmentService);

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  attendanceId: number | null = null;

  loading = false;
  saving = false;

  studentsLoading = false;
  enrollmentsLoading = false;
  assignmentsLoading = false;

  errorMessage = '';

  students: Student[] = [];
  enrollments: StudentEnrollmentRecord[] = [];
  assignments: TeacherSubjectAssignment[] = [];

  studentSearch = '';

  readonly statuses: AttendanceStatus[] = [
    'PRESENT',
    'ABSENT',
    'LATE',
    'HALF_DAY',
    'LEAVE'
  ];

  form = this.fb.group({
    studentId: [
      null as number | null,
      [Validators.required, Validators.min(1)]
    ],

    studentEnrollmentId: [
      null as number | null,
      [Validators.required, Validators.min(1)]
    ],

    teacherSubjectAssignmentId: [
      null as number | null,
      [Validators.required, Validators.min(1)]
    ],

    attendanceDate: [
      this.getToday(),
      Validators.required
    ],

    status: [
      'PRESENT' as AttendanceStatus,
      Validators.required
    ],

    remarks: [
      '',
      Validators.maxLength(500)
    ]
  });

  get isEditMode(): boolean {
    return this.attendanceId !== null;
  }

  get filteredStudents(): Student[] {

    const query = this.studentSearch.trim().toLowerCase();

    if (!query) {
      return this.students;
    }

    return this.students.filter(student =>
      `${student.firstName ?? ''} ${student.lastName ?? ''}`
        .toLowerCase()
        .includes(query) ||

      String(student.id).includes(query) ||

      (student.studentCode ?? '')
        .toLowerCase()
        .includes(query) ||

      (student.admissionNo ?? '')
        .toLowerCase()
        .includes(query)
    );
  }

  get selectedStudent(): Student | undefined {

    const studentId = this.form.controls.studentId.value;

    return this.students.find(
      student => student.id === studentId
    );
  }

  get selectedEnrollment(): StudentEnrollmentRecord | undefined {

    const enrollmentId =
      this.form.controls.studentEnrollmentId.value;

    return this.enrollments.find(
      enrollment => enrollment.id === enrollmentId
    );
  }

  get selectedAssignment(): TeacherSubjectAssignment | undefined {

    const assignmentId =
      this.form.controls.teacherSubjectAssignmentId.value;

    return this.assignments.find(
      assignment => assignment.id === assignmentId
    );
  }

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (id && id !== 'new') {

      const parsedId = Number(id);

      if (!Number.isInteger(parsedId) || parsedId <= 0) {
        this.errorMessage = 'Invalid attendance ID.';
        return;
      }

      this.attendanceId = parsedId;
    }

    this.registerFormSubscriptions();

    // Load students first.
    // Edit attendance is loaded only after students are available.
    this.loadStudents();
  }

  private registerFormSubscriptions(): void {

    this.form.controls.studentId.valueChanges.subscribe(studentId => {

      this.form.patchValue({
        studentEnrollmentId: null,
        teacherSubjectAssignmentId: null
      }, { emitEvent: false });

      this.enrollments = [];
      this.assignments = [];

      if (studentId && !this.isEditMode) {
        this.loadEnrollments(studentId);
      }
    });

    this.form.controls.studentEnrollmentId.valueChanges.subscribe(
      enrollmentId => {

        this.form.patchValue({
          teacherSubjectAssignmentId: null
        }, { emitEvent: false });

        this.assignments = [];

        if (enrollmentId && !this.isEditMode) {

          const enrollment = this.enrollments.find(
            item => item.id === enrollmentId
          );

          if (enrollment) {
            this.loadAssignments(enrollment);
          }
        }
      }
    );
  }

  loadStudents(): void {

    this.studentsLoading = true;

    this.studentService.getStudents(0, 100)
      .pipe(
        finalize(() => {
          this.studentsLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: response => {

          this.students = response.content ?? [];

          if (this.isEditMode) {
            this.loadAttendance();
          }

          this.cdr.detectChanges();
        },

        error: error => {

          console.error('Unable to load students:', error);

          this.errorMessage =
            error?.error?.message ?? 'Unable to load students.';
        }
      });
  }

  loadEnrollments(
    studentId: number,
    selectedEnrollmentId?: number,
    selectedAssignmentId?: number
  ): void {

    this.enrollmentsLoading = true;
    this.enrollments = [];
    this.assignments = [];

    this.enrollmentService.getEnrollments(0, 1000)
      .pipe(
        finalize(() => {
          this.enrollmentsLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: response => {

          this.enrollments = (response.content ?? []).filter(
            enrollment =>
              enrollment.studentId === studentId &&
              enrollment.active &&
              enrollment.enrollmentStatus === 'ACTIVE'
          );

          if (selectedEnrollmentId) {

            const selectedEnrollment = this.enrollments.find(
              enrollment => enrollment.id === selectedEnrollmentId
            );

            if (!selectedEnrollment) {
              this.errorMessage =
                'The attendance enrollment is not available or is inactive.';
              return;
            }

            this.form.controls.studentEnrollmentId.setValue(
              selectedEnrollment.id,
              { emitEvent: false }
            );

            this.loadAssignments(
              selectedEnrollment,
              selectedAssignmentId
            );
          }

          this.cdr.detectChanges();
        },

        error: error => {

          console.error('Enrollment API error:', error);

          this.errorMessage =
            error?.error?.message ??
            'Unable to load student enrollments.';
        }
      });
  }

  loadAssignments(
    enrollment: StudentEnrollmentRecord,
    selectedAssignmentId?: number
  ): void {

    this.assignmentsLoading = true;
    this.assignments = [];

    this.assignmentService.getAssignments()
      .pipe(
        finalize(() => {
          this.assignmentsLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: response => {

          this.assignments = (response ?? []).filter(
            assignment =>
              assignment.active &&
              assignment.classRoomId === enrollment.classRoomId &&
              assignment.sectionId === enrollment.sectionId &&
              assignment.academicSessionId === enrollment.academicSessionId
          );

          if (selectedAssignmentId) {

            const selectedAssignment = this.assignments.find(
              assignment => assignment.id === selectedAssignmentId
            );

            if (!selectedAssignment) {
              this.errorMessage =
                'The original teacher-subject assignment is not available.';
              return;
            }

            this.form.controls.teacherSubjectAssignmentId.setValue(
              selectedAssignment.id,
              { emitEvent: false }
            );

          } else if (
            !this.isEditMode &&
            this.assignments.length === 1
          ) {

            this.form.controls.teacherSubjectAssignmentId.setValue(
              this.assignments[0].id,
              { emitEvent: false }
            );
          }

          this.cdr.detectChanges();
        },

        error: error => {

          console.error('Unable to load assignments:', error);

          this.errorMessage =
            error?.error?.message ??
            'Unable to load teacher-subject assignments.';
        }
      });
  }

  loadAttendance(): void {

    if (this.attendanceId === null) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.attendanceService.getById(this.attendanceId)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: record => {

          const student = this.students.find(
            item => item.id === record.studentId
          );

          if (!student) {
            this.errorMessage =
              'The student associated with this attendance was not found.';
            return;
          }

          this.studentSearch =
            `${student.firstName} ${student.lastName}`.trim();

          // Patch parent selection without triggering reset subscriptions.
          this.form.patchValue({
            studentId: record.studentId,
            attendanceDate: record.attendanceDate,
            status: record.status,
            remarks: record.remarks ?? ''
          }, { emitEvent: false });

          // Load enrollment and assignment in sequence.
          this.loadEnrollments(
            record.studentId,
            record.studentEnrollmentId,
            record.teacherSubjectAssignmentId
          );

          this.cdr.detectChanges();
        },

        error: error => {

          console.error('Unable to load attendance:', error);

          this.errorMessage =
            error?.error?.message ??
            'Unable to load attendance details.';
        }
      });
  }

  save(): void {

    if (this.form.invalid || this.saving) {

      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    const request: StudentAttendanceRequest = {

      studentEnrollmentId: value.studentEnrollmentId!,

      teacherSubjectAssignmentId:
        value.teacherSubjectAssignmentId!,

      attendanceDate: value.attendanceDate!,

      status: value.status!,

      remarks: value.remarks ?? ''
    };

    this.saving = true;
    this.errorMessage = '';

    const operation =
      this.isEditMode && this.attendanceId !== null
        ? this.attendanceService.updateAttendance(
            this.attendanceId,
            request
          )
        : this.attendanceService.markAttendance(request);

    operation
      .pipe(
        finalize(() => {
          this.saving = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: () => {

          this.router.navigate([
            '/attendance/student-attendance'
          ]);
        },

        error: error => {

          console.error('Unable to save attendance:', error);

          this.errorMessage =
            error?.error?.message ??
            'Unable to save student attendance.';
        }
      });
  }

  cancel(): void {

    this.router.navigate([
      '/attendance/student-attendance'
    ]);
  }

  private getToday(): string {

    const now = new Date();
    const offset = now.getTimezoneOffset();

    return new Date(now.getTime() - offset * 60_000)
      .toISOString()
      .slice(0, 10);
  }
}
