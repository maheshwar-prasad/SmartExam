import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { StudentService } from '../student.service';
import { Student } from '../student.model';

import { StudentDocumentService } from './student-document.service';
import {
  StudentDocument,
  StudentDocumentType
} from './student-document.model';

@Component({
  selector: 'app-student-document-view',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './student-document-view.html',
  styleUrl: './student-document-view.scss'
})
export class StudentDocumentView implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly studentService = inject(StudentService);
  private readonly documentService = inject(StudentDocumentService);
  private readonly cdr = inject(ChangeDetectorRef);

  studentId!: number;

  student: Student | null = null;

  documents: StudentDocument[] = [];

  loading = false;
  studentLoading = false;

  errorMessage = '';

  actionInProgress: number | null = null;

  ngOnInit(): void {

    const id =
      Number(this.route.snapshot.paramMap.get('studentId'));

    if (!id || Number.isNaN(id)) {

      this.errorMessage =
        'Invalid student ID.';

      return;
    }

    this.studentId = id;

    this.loadStudent();
    this.loadDocuments();
  }

  loadStudent(): void {

    this.studentLoading = true;

    this.studentService
      .getStudentById(this.studentId)
      .subscribe({

        next: (student) => {

          this.student = student;

          this.studentLoading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load student',
            error
          );

          this.studentLoading = false;

          this.errorMessage =
            'Unable to load student details.';

          this.cdr.detectChanges();
        }
      });
  }

  loadDocuments(): void {

    this.loading = true;
    this.errorMessage = '';

    this.documentService
      .getByStudentId(this.studentId)
      .subscribe({

        next: (documents) => {

          this.documents = documents ?? [];

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load student documents',
            error
          );

          this.loading = false;

          this.errorMessage =
            'Unable to load student documents.';

          this.cdr.detectChanges();
        }
      });
  }

  uploadDocument(): void {

    this.router.navigate([
      '/students/documents',
      this.studentId,
      'upload'
    ]);
  }

  goBack(): void {

    this.router.navigate([
      '/students/documents'
    ]);
  }

  downloadDocument(studentDocument: StudentDocument): void {

    this.actionInProgress = studentDocument.id;

    this.documentService
      .download(studentDocument.id)
      .subscribe({

        next: (blob) => {

          const url =
            window.URL.createObjectURL(blob);

          const anchor =
            window.document.createElement('a');

          anchor.href = url;

          anchor.download =
            studentDocument.originalFileName;

          document.body.appendChild(anchor);

          anchor.click();

          anchor.remove();

          window.URL.revokeObjectURL(url);

          this.actionInProgress = null;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to download document',
            error
          );

          this.actionInProgress = null;

          this.errorMessage =
            'Unable to download document.';

          this.cdr.detectChanges();
        }
      });
  }

  deactivateDocument(document: StudentDocument): void {

    if (!confirm(
      `Deactivate "${document.documentName}"?`
    )) {
      return;
    }

    this.actionInProgress = document.id;

    this.documentService
      .deactivate(document.id)
      .subscribe({

        next: () => {

          document.active = false;

          this.actionInProgress = null;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to deactivate document',
            error
          );

          this.actionInProgress = null;

          this.errorMessage =
            'Unable to deactivate document.';

          this.cdr.detectChanges();
        }
      });
  }

  activateDocument(document: StudentDocument): void {

    this.actionInProgress = document.id;

    this.documentService
      .activate(document.id)
      .subscribe({

        next: () => {

          document.active = true;

          this.actionInProgress = null;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to activate document',
            error
          );

          this.actionInProgress = null;

          this.errorMessage =
            'Unable to activate document.';

          this.cdr.detectChanges();
        }
      });
  }

  getStudentName(): string {

    if (!this.student) {
      return 'Student';
    }

    return [
      this.student.firstName,
      this.student.lastName
    ]
      .filter(Boolean)
      .join(' ');
  }

  getClassName(): string {

    if (!this.student) {
      return '-';
    }

    const className =
      this.student.className ?? '';

    const sectionName =
      this.student.sectionName ?? '';

    if (className && sectionName) {
      return `${className} - ${sectionName}`;
    }

    return className || sectionName || '-';
  }

  getDocumentTypeLabel(
    type: StudentDocumentType
  ): string {

    return type
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, char => char.toUpperCase());
  }

  getFileSize(size?: number): string {

    if (!size) {
      return '-';
    }

    if (size < 1024) {
      return `${size} B`;
    }

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  getFileIcon(contentType?: string): string {

    if (contentType === 'application/pdf') {
      return 'PDF';
    }

    if (contentType?.startsWith('image/')) {
      return 'IMG';
    }

    return 'FILE';
  }
    openUploadPage(): void {
      this.router.navigate([
        '/students/documents/upload'
      ]);
    }
}
