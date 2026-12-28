import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { StudentService } from '../student.service';
import { Student } from '../student.model';

@Component({
  selector: 'app-student-document-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './student-document-list.html',
  styleUrl: './student-document-list.scss'
})
export class StudentDocumentList implements OnInit {

  private readonly studentService = inject(StudentService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  students: Student[] = [];

  filteredStudents: Student[] = [];

  searchText = '';

  page = 0;
  size = 20;

  totalElements = 0;
  totalPages = 0;

  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {

    this.loading = true;
    this.errorMessage = '';

    this.studentService
      .getStudents(this.page, this.size)
      .subscribe({
        next: (response) => {

          this.students = response.content ?? [];

          this.totalElements = response.totalElements ?? 0;
          this.totalPages = response.totalPages ?? 0;

          this.applyFilter();

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load students',
            error
          );

          this.loading = false;

          this.errorMessage =
            'Unable to load students. Please try again.';

          this.cdr.detectChanges();
        }
      });
  }

  applyFilter(): void {

    const search =
      this.searchText.trim().toLowerCase();

    if (!search) {
      this.filteredStudents = [...this.students];
      return;
    }

    this.filteredStudents =
      this.students.filter(student => {

        const fullName =
          `${student.firstName ?? ''} ${student.lastName ?? ''}`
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
            .includes(search)
        );
      });
  }

  onSearch(): void {
    this.applyFilter();
  }

  clearSearch(): void {
    this.searchText = '';
    this.applyFilter();
  }

  viewDocuments(student: Student): void {

    this.router.navigate([
      '/students/documents',
      student.id
    ]);
  }

  uploadDocument(student: Student): void {

    this.router.navigate([
      '/students/documents',
      student.id,
      'upload'
    ]);
  }

  previousPage(): void {

    if (this.page <= 0) {
      return;
    }

    this.page--;
    this.loadStudents();
  }

  nextPage(): void {

    if (this.page >= this.totalPages - 1) {
      return;
    }

    this.page++;
    this.loadStudents();
  }

  getStudentName(student: Student): string {

    return [
      student.firstName,
      student.lastName
    ]
      .filter(Boolean)
      .join(' ');
  }

  getClassName(student: Student): string {

    const className =
      student.className ?? '';

    const sectionName =
      student.sectionName ?? '';

    if (className && sectionName) {
      return `${className} - ${sectionName}`;
    }

    return className || sectionName || '-';
  }
}
