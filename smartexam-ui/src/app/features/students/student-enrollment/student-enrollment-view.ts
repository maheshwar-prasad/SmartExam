import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { MatIconModule } from '@angular/material/icon';

import {
  StudentEnrollmentRecord
} from './student-enrollment.model';

import {
  StudentEnrollmentService
} from './student-enrollment.service';


@Component({
  selector: 'app-student-enrollment-view',

  standalone: true,

  imports: [
    CommonModule,
    MatIconModule
  ],

  templateUrl:
    './student-enrollment-view.html',

  styleUrl:
    './student-enrollment-view.css'
})
export class StudentEnrollmentView
  implements OnInit {

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly enrollmentService =
    inject(StudentEnrollmentService);

  private readonly cdr =
    inject(ChangeDetectorRef);


  enrollmentId: number | null = null;

  enrollment:
    StudentEnrollmentRecord | null = null;

  loading = false;

  errorMessage = '';


  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {

    this.route.paramMap.subscribe(params => {

      const id = params.get('id');

      const parsedId =
        Number(id);

      if (
        !id ||
        !Number.isFinite(parsedId) ||
        parsedId <= 0
      ) {

        this.errorMessage =
          'Invalid enrollment ID.';

        return;
      }

      this.enrollmentId =
        parsedId;

      this.loadEnrollment();

    });

  }


  // =====================================================
  // LOAD ENROLLMENT
  // =====================================================

  loadEnrollment(): void {

    if (!this.enrollmentId) {
      return;
    }

    this.loading = true;

    this.errorMessage = '';

    this.enrollmentService
      .getEnrollmentById(
        this.enrollmentId
      )
      .subscribe({

        next: response => {

          console.log(
            'Enrollment View API Response:',
            response
          );

          this.enrollment =
            response;

          this.loading = false;

          this.cdr.detectChanges();

        },

        error: error => {

          console.error(
            'Failed to load enrollment:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to load student enrollment.';

          this.cdr.detectChanges();

        }

      });

  }


  // =====================================================
  // EDIT
  // =====================================================

  editEnrollment(): void {

    if (!this.enrollmentId) {
      return;
    }

    this.router.navigate([
      '/students/enrollment',
      this.enrollmentId,
      'edit'
    ]);

  }


  // =====================================================
  // BACK
  // =====================================================

  backToEnrollments(): void {

    this.router.navigate([
      '/students/enrollment'
    ]);

  }


  // =====================================================
  // STATUS
  // =====================================================

  get statusLabel(): string {

    return this.enrollment?.active
      ? 'Active'
      : 'Inactive';

  }

}
