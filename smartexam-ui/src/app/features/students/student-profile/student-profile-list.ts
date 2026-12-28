import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { Student } from '../student.model';
import { StudentService } from '../student.service';

@Component({
  selector: 'app-student-profile-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './student-profile-list.html',
  styleUrl: './student-profile-list.scss'
})
export class StudentProfileList implements OnInit {

  private readonly studentService = inject(StudentService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  students: Student[] = [];

  filteredStudents: Student[] = [];

  searchText = '';

  loading = false;

  errorMessage = '';

  ngOnInit(): void {
    this.loadStudents();
  }

  // =========================================================
  // Load Students
  // =========================================================

  loadStudents(): void {

    this.loading = true;
    this.errorMessage = '';

    this.studentService
      .getStudents(0, 1000)
      .subscribe({
        next: (response) => {

          this.students = (response.content ?? [])
            .filter(student => student.active);

          this.filteredStudents = [...this.students];

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load students:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load students.';

          this.cdr.detectChanges();
        }
      });
  }

  // =========================================================
  // Search
  // =========================================================

  onSearch(): void {

    const search = this.searchText
      .trim()
      .toLowerCase();

    if (!search) {
      this.filteredStudents = [...this.students];
      return;
    }

    this.filteredStudents = this.students.filter(student => {

      const fullName = [
        student.firstName,
        student.lastName
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return (
        fullName.includes(search) ||
        (student.studentCode ?? '')
          .toLowerCase()
          .includes(search) ||
        (student.admissionNo ?? '')
          .toLowerCase()
          .includes(search) ||
        (student.rollNo ?? '')
          .toLowerCase()
          .includes(search) ||
        (student.mobile ?? '')
          .toLowerCase()
          .includes(search) ||
        (student.email ?? '')
          .toLowerCase()
          .includes(search)
      );
    });
  }

  // =========================================================
  // Clear Search
  // =========================================================

  clearSearch(): void {

    this.searchText = '';

    this.filteredStudents = [...this.students];
  }

  // =========================================================
  // Open Student Profile
  // =========================================================

  viewProfile(studentId: number): void {

    this.router.navigate([
      '/students',
      'student-profile',
      studentId
    ]);
  }

  // =========================================================
  // Student Name
  // =========================================================

  getStudentName(student: Student): string {

    return [
      student.firstName,
      student.lastName
    ]
      .filter(Boolean)
      .join(' ');
  }

  // =========================================================
  // Initials
  // =========================================================

  getInitials(student: Student): string {

    const first =
      student.firstName?.charAt(0) ?? '';

    const last =
      student.lastName?.charAt(0) ?? '';

    return `${first}${last}`.toUpperCase();
  }
}
