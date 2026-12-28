import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import {
  StudentInfo,
  CurrentEnrollment
} from './student-profile.model';
import { StudentProfileService } from './student-profile.service';
import { StudentService } from '../student.service';
import { Student } from '../student.model';

@Component({
  selector: 'app-student-profile-edit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './student-profile-edit.html',
  styleUrl: './student-profile-edit.scss'
})
export class StudentProfileEdit implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly studentProfileService =
    inject(StudentProfileService);

  private readonly studentService =
    inject(StudentService);

  private readonly cdr =
    inject(ChangeDetectorRef);

  studentId = 0;

   student: StudentInfo | null = null;

   studentRecord: Student | null = null;

  currentEnrollment: CurrentEnrollment | null = null;

  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';

  // =========================================================
  // Form
  // =========================================================

  form = {
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',

    fatherName: '',
    motherName: '',
    guardianName: '',

    mobile: '',
    email: '',
    address: '',
    photoUrl: ''
  };

  // =========================================================
  // Init
  // =========================================================

  ngOnInit(): void {

    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!id || id <= 0) {

      this.errorMessage =
        'Invalid student ID.';

      return;
    }

    this.studentId = id;

    this.loadStudent();
  }

  // =========================================================
  // Load Student
  // =========================================================

  loadStudent(): void {

    this.loading = true;

    this.errorMessage = '';
    this.successMessage = '';

    this.studentProfileService
      .getStudentProfile(this.studentId)
      .subscribe({

        next: (response) => {

          this.student = response.student;

          this.currentEnrollment =
            response.currentEnrollment ?? null;

          this.populateForm(response.student);

          /*
           * Load the actual Student record because the
           * existing StudentUpdateRequest requires:
           *
           * organizationId
           * classId
           * sectionId
           */
          this.studentService
            .getStudentById(this.studentId)
            .subscribe({

              next: (student) => {

                this.studentRecord = student;

                this.loading = false;

                this.cdr.detectChanges();
              },

              error: (error) => {

                console.error(
                  'Failed to load student record:',
                  error
                );

                this.loading = false;

                this.errorMessage =
                  error?.error?.message ||
                  'Unable to load student information.';

                this.cdr.detectChanges();
              }
            });
        },

        error: (error) => {

          console.error(
            'Failed to load student profile:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load student information.';

          this.cdr.detectChanges();
        }
      });
  }

  // =========================================================
  // Populate Form
  // =========================================================

  private populateForm(student: StudentInfo): void {

    this.form = {

      firstName:
        student.firstName ?? '',

      lastName:
        student.lastName ?? '',

      dateOfBirth:
        student.dateOfBirth ?? '',

      gender:
        student.gender ?? '',

      bloodGroup:
        student.bloodGroup ?? '',

      fatherName:
        student.fatherName ?? '',

      motherName:
        student.motherName ?? '',

      guardianName:
        student.guardianName ?? '',

      mobile:
        student.mobile ?? '',

      email:
        student.email ?? '',

      address:
        student.address ?? '',

      photoUrl:
        student.photoUrl ?? ''
    };
  }

  // =========================================================
  // Save
  // =========================================================
    save(): void {

      if (!this.validateForm()) {
        return;
      }

      if (!this.student) {
        return;
      }

      if (!this.studentRecord) {

        this.errorMessage =
          'Student information is missing.';

        return;
      }

      const studentRecord = this.studentRecord;

      if (!studentRecord.organizationId) {

        this.errorMessage =
          'Student organization information is missing.';

        return;
      }

      if (!studentRecord.classId) {

        this.errorMessage =
          'Student class information is missing.';

        return;
      }

      if (!studentRecord.sectionId) {

        this.errorMessage =
          'Student section information is missing.';

        return;
      }

      const organizationId =
        studentRecord.organizationId;

      const classId =
        studentRecord.classId;

      const sectionId =
        studentRecord.sectionId;

      this.saving = true;

      this.errorMessage = '';
      this.successMessage = '';

      const request = {

        organizationId,

        classId,

        sectionId,

        firstName:
          this.form.firstName.trim(),

        lastName:
          this.form.lastName.trim(),

        dateOfBirth:
          this.form.dateOfBirth,

        gender:
          this.form.gender,

        bloodGroup:
          this.form.bloodGroup || undefined,

        fatherName:
          this.form.fatherName,

        motherName:
          this.form.motherName.trim() || undefined,

        guardianName:
          this.form.guardianName.trim() || undefined,

        mobile:
          this.form.mobile,

        email:
          this.form.email.trim() || undefined,

        address:
          this.form.address.trim() || undefined,

        photoUrl:
          this.form.photoUrl.trim() || undefined
      };

      this.studentService
        .updateStudent(this.studentId, request)
        .subscribe({

          next: () => {

            this.saving = false;

            this.successMessage =
              'Student information updated successfully.';

            this.cdr.detectChanges();

            setTimeout(() => {

              this.router.navigate([
                '/students',
                'student-profile',
                this.studentId
              ]);

            }, 700);
          },

          error: (error) => {

            console.error(
              'Failed to update student:',
              error
            );

            this.saving = false;

            this.errorMessage =
              error?.error?.message ||
              'Unable to update student information.';

            this.cdr.detectChanges();
          }
        });
    }

  // =========================================================
  // Validation
  // =========================================================

  private validateForm(): boolean {

    this.errorMessage = '';

    if (!this.form.firstName.trim()) {

      this.errorMessage =
        'First name is required.';

      return false;
    }

    if (!this.form.mobile.trim() &&
        !this.form.email.trim()) {

      this.errorMessage =
        'Please provide at least a mobile number or email address.';

      return false;
    }

    return true;
  }

  // =========================================================
  // Cancel
  // =========================================================

  cancel(): void {

    this.router.navigate([
      '/students',
      'student-profile',
      this.studentId
    ]);
  }

  // =========================================================
  // Back
  // =========================================================

  goBack(): void {

    this.router.navigate([
      '/students',
      'student-profile',
      this.studentId
    ]);
  }
}
