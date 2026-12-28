import { Component, OnInit, inject,ChangeDetectorRef } from '@angular/core';
import { StudentService } from '../student.service';
import { Student } from '../student.model';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [
    FormsModule,
    MatIconModule,
    RouterLink
  ],
  templateUrl: './student-list.html',
  styleUrl: './student-list.css'
})
export class StudentList implements OnInit {

  private readonly studentService = inject(StudentService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);

  students: Student[] = [];

  currentPage = 0;
  pageSize = 10;

  totalElements = 0;
  totalPages = 0;

  loading = false;

  searchText = '';
  statusFilter = 'ALL';
  classFilter = 'ALL';

  ngOnInit(): void {
    this.loadStudents();
  }
  get filteredStudents(): Student[] {

    const search = this.searchText
      .trim()
      .toLowerCase();

    return this.students.filter(student => {

      // Search
      const matchesSearch =
        !search ||
        `${student.firstName} ${student.lastName}`
          .toLowerCase()
          .includes(search) ||
        student.email?.toLowerCase().includes(search) ||
        student.mobile?.includes(search) ||
        student.studentCode?.toLowerCase().includes(search) ||
        student.admissionNo?.toLowerCase().includes(search);

      // Status
      const matchesStatus =
        this.statusFilter === 'ALL' ||
        (this.statusFilter === 'ACTIVE' && student.active) ||
        (this.statusFilter === 'INACTIVE' && !student.active);

      // Class
      const matchesClass =
        this.classFilter === 'ALL' ||
        student.className === this.classFilter;

      return matchesSearch && matchesStatus && matchesClass;
    });
  }
  loadStudents(): void {

    this.loading = true;

    this.studentService
      .getStudents(this.currentPage, this.pageSize)
      .subscribe({

        next: (response) => {

          console.log('Student API Response:', response);

          this.students = response.content;

          this.currentPage = response.page;
          this.pageSize = response.size;
          this.totalElements = response.totalElements;
          this.totalPages = response.totalPages;

          this.loading = false;

          console.log('Students:', this.students);
          console.log('Loading:', this.loading);

          // Force UI refresh
          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load students:',
            error
          );

          this.loading = false;

          // Force UI refresh
          this.cdr.detectChanges();
        }

      });
  }

  nextPage(): void {

    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.loadStudents();
    }
  }

  previousPage(): void {

    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadStudents();
    }
  }
  clearFilters(): void {

    this.searchText = '';
    this.statusFilter = 'ALL';
    this.classFilter = 'ALL';

  }
 // =========================================================
  // STUDENT ACTIONS
  // =========================================================

  viewStudent(student: Student): void {

    console.log(
      'View student:',
      student
    );
     this.router.navigate([
        '/students',
        student.id
      ]);
  }


  editStudent(student: Student): void {

    console.log(
      'Edit student:',
      student
    );
  if (!student?.id) {
      console.error('Student ID is missing');
      return;
    }
     this.router.navigate([
        '/students',
        'admission',
        student.id
      ]);
  }

  deleteStudent(student: Student): void {

    const fullName =
      `${student.firstName} ${student.lastName}`;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${fullName}?`
    );

    if (!confirmed) {
      return;
    }

    this.studentService
      .deleteStudent(student.id)
      .subscribe({

        next: () => {

          console.log(
            'Student deleted successfully:',
            student.id
          );

          // Reload current page
          this.loadStudents();
        },

        error: (error) => {

          console.error(
            'Student deletion failed:',
            error
          );

          alert(
            error?.error?.message ||
            'Unable to delete student. Please try again.'
          );
        }

      });
  }

  activateStudent(student: Student): void {

    const fullName =
      `${student.firstName} ${student.lastName}`;

    const confirmed = window.confirm(
      `Are you sure you want to activate ${fullName}?`
    );

    if (!confirmed) {
      return;
    }

    this.studentService
      .activateStudent(student.id)
      .subscribe({

        next: (response) => {

          console.log(
            'Student activated successfully:',
            response
          );

          this.loadStudents();
        },

        error: (error) => {

          console.error(
            'Student activation failed:',
            error
          );

          alert(
            error?.error?.message ||
            'Unable to activate student.'
          );
        }

      });
  }

  viewStudentProfile(studentId: number): void {
    this.router.navigate([
      '/students',
      'profile',
      studentId
    ]);
  }

}
