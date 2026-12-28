import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  Student,
  PageResponse
} from '../student.model';

import { StudentService } from '../student.service';

import { StudentIdCardService } from './student-id-card.service';

import {
  StudentIdCard,
  StudentIdCardBulkResponse
} from './student-id-card.model';


@Component({
  selector: 'app-student-id-card-list',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule
  ],

  templateUrl: './student-id-card-list.html',

  styleUrl: './student-id-card-list.scss'
})
export class StudentIdCardList implements OnInit {

  private readonly studentService =
    inject(StudentService);

  private readonly idCardService =
    inject(StudentIdCardService);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);


  students: Student[] = [];

  idCards: Map<number, StudentIdCard> =
    new Map<number, StudentIdCard>();

  selectedStudentIds: Set<number> =
    new Set<number>();

  loading = false;

  generating = false;

  errorMessage = '';

  successMessage = '';

  searchText = '';

  academicSessionId = 1;

  templateName = 'DEFAULT';

  remarks = '';

  bulkResult:
    StudentIdCardBulkResponse | null = null;


  ngOnInit(): void {
    this.loadStudents();
  }


  loadStudents(): void {

    this.loading = true;
    this.errorMessage = '';

    this.studentService
      .getStudents(0, 1000)
      .subscribe({

        next: (
          response: PageResponse<Student>
        ) => {

          this.students =
            response.content ?? [];

          this.loadExistingCards();

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: () => {

          this.loading = false;

          this.errorMessage =
            'Unable to load students.';

          this.cdr.detectChanges();
        }
      });
  }


  loadExistingCards(): void {

    this.students.forEach(student => {

      this.idCardService
        .getByStudentId(student.id)
        .subscribe({

          next: cards => {

            if (cards?.length) {

              const activeCard =
                cards.find(card => card.active);

              if (activeCard) {

                this.idCards.set(
                  student.id,
                  activeCard
                );
              }
            }

            this.cdr.detectChanges();
          },

          error: () => {
            // Ignore individual card errors
          }
        });

    });
  }


  get filteredStudents(): Student[] {

    const search =
      this.searchText
        .trim()
        .toLowerCase();

    if (!search) {
      return this.students;
    }

    return this.students.filter(student => {

      const text = [
        student.firstName,
        student.lastName,
        student.studentCode,
        student.admissionNo,
        student.rollNo
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return text.includes(search);
    });
  }


  toggleStudent(studentId: number): void {

    if (
      this.selectedStudentIds.has(studentId)
    ) {

      this.selectedStudentIds.delete(studentId);

    } else {

      this.selectedStudentIds.add(studentId);
    }
  }


  isSelected(studentId: number): boolean {

    return this.selectedStudentIds
      .has(studentId);
  }


  toggleSelectAll(): void {

    const students =
      this.filteredStudents;

    const allSelected =
      students.length > 0 &&
      students.every(student =>
        this.selectedStudentIds
          .has(student.id)
      );


    if (allSelected) {

      students.forEach(student =>
        this.selectedStudentIds
          .delete(student.id)
      );

    } else {

      students.forEach(student => {

        if (student.active) {

          this.selectedStudentIds
            .add(student.id);
        }

      });
    }
  }


  get allSelected(): boolean {

    const students =
      this.filteredStudents;

    return students.length > 0 &&
      students.every(student =>
        this.selectedStudentIds
          .has(student.id)
      );
  }


  generateBulk(): void {

    if (this.selectedStudentIds.size === 0) {

      this.errorMessage =
        'Please select at least one student.';

      return;
    }

    if (!this.academicSessionId) {

      this.errorMessage =
        'Please select academic session.';

      return;
    }


    this.generating = true;

    this.errorMessage = '';

    this.successMessage = '';

    this.bulkResult = null;


    const request = {

      studentIds:
        Array.from(
          this.selectedStudentIds
        ),

      academicSessionId:
        this.academicSessionId,

      templateName:
        this.templateName,

      remarks:
        this.remarks || undefined
    };


    this.idCardService
      .generateBulk(request)
      .subscribe({

        next: response => {

          this.bulkResult =
            response;

          this.generating = false;

          if (response.success > 0) {

            this.successMessage =
              `${response.success} ID card(s) generated successfully.`;
          }

          this.loadExistingCards();

          this.cdr.detectChanges();
        },

        error: error => {

          this.generating = false;

          this.errorMessage =
            error?.error?.message ??
            'Bulk ID card generation failed.';

          this.cdr.detectChanges();
        }
      });
  }


  download(card: StudentIdCard): void {

    this.idCardService
      .download(card.id)
      .subscribe({

        next: blob => {

          const url =
            window.URL.createObjectURL(blob);

          const anchor =
            document.createElement('a');

          anchor.href = url;

          anchor.download =
            card.fileName ??
            `${card.cardNumber ?? 'student-id-card'}.pdf`;

          anchor.click();

          window.URL.revokeObjectURL(url);
        },

        error: () => {

          this.errorMessage =
            'Unable to download ID card.';
        }
      });
  }


  viewStudent(studentId: number): void {

    this.router.navigate([
      '/students',
      studentId
    ]);
  }


  clearSelection(): void {

    this.selectedStudentIds.clear();

    this.bulkResult = null;
  }


  getStudentName(student: Student): string {

    return [
      student.firstName,
      student.lastName
    ]
      .filter(Boolean)
      .join(' ');
  }
}
