import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit
} from '@angular/core';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  Student
} from '../student.model';

import {
  StudentService
} from '../student.service';


@Component({
  selector: 'app-student-view',
  standalone: true,
  templateUrl: './student-view.html',
  styleUrl: './student-view.css'
})
export class StudentView implements OnInit {

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly studentService =
    inject(StudentService);

  private readonly cdr =
    inject(ChangeDetectorRef);


  studentId!: number;

  student: Student | null = null;

  loading = true;

  errorMessage = '';


  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {

    this.studentId =
      Number(
        this.route.snapshot.paramMap.get('id')
      );

    console.log(
      'Student ID:',
      this.studentId
    );

    if (!this.studentId) {

      this.loading = false;

      this.errorMessage =
        'Invalid student ID.';

      this.cdr.detectChanges();

      return;
    }

    this.loadStudent();
  }


  // =====================================================
  // LOAD STUDENT
  // =====================================================

  loadStudent(): void {

    this.loading = true;

    this.errorMessage = '';

    this.studentService
      .getStudentById(this.studentId)
      .subscribe({

        next: (response) => {

          console.log(
            'Student API response:',
            response
          );

          this.student =
            response;

          console.log(
            'Student assigned:',
            this.student
          );

          this.loading =
            false;

          console.log(
            'Loading:',
            this.loading
          );

          this.cdr.detectChanges();
        },


        error: (error) => {

          console.error(
            'Student API failed:',
            error
          );

          this.student =
            null;

          this.loading =
            false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load student details.';

          this.cdr.detectChanges();
        }

      });
  }


  // =====================================================
  // BACK
  // =====================================================

  backToStudents(): void {

    this.router.navigate([
      '/students'
    ]);
  }


  // =====================================================
  // EDIT
  // =====================================================

  editStudent(): void {
    if (!this.student?.id) {
      console.error('Student ID is missing');
      return;
    }

    console.log('Editing student:', this.student.id);

    this.router.navigate([
      '/students',
      'admission',
      this.student.id
    ]);
  }

}
