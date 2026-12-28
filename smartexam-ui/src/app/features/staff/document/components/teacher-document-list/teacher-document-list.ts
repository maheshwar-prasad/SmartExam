import {
  Component,
  OnInit,
  inject, ChangeDetectorRef
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  MatIconModule
} from '@angular/material/icon';

import {
  StaffDocument
} from '../../models/staff-document.model';

import {
  StaffDocumentService
} from '../../services/staff-document.service';

import {
  Teacher
} from '../../../teacher/models/teacher.model';

import {
  TeacherService
} from '../../../teacher/services/teacher.service';


import { AuthService } from '../../../../../core/auth/auth';

@Component({
  selector: 'app-teacher-document-list',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './teacher-document-list.html',
  styleUrl: './teacher-document-list.scss'
})
export class TeacherDocumentListComponent
  implements OnInit {

  private readonly authService = inject(AuthService);

  private get organizationId(): number {
    const organizationId = this.authService.getUser()?.organizationId;

    if (organizationId == null || !Number.isInteger(Number(organizationId)) || Number(organizationId) <= 0) {
      throw new Error('Organization information is missing. Please log in again.');
    }

    return Number(organizationId);
  }


  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly documentService =
    inject(StaffDocumentService);

  private readonly teacherService =
    inject(TeacherService);

  private readonly cdr = inject(ChangeDetectorRef);
  teacherId: number | null = null;

  teacher: Teacher | null = null;

  documents: StaffDocument[] = [];

  loading = false;

  errorMessage = '';

  successMessage = '';


  ngOnInit(): void {

    const id =
      this.route.snapshot.paramMap.get('teacherId');

    if (!id) {
      this.errorMessage =
        'Teacher ID is missing.';
      return;
    }

    this.teacherId = Number(id);

    if (
      !this.teacherId ||
      this.teacherId <= 0
    ) {
      this.errorMessage =
        'Invalid teacher ID.';
      return;
    }

    this.loadTeacher();

    this.loadDocuments();
  }


  // ============================================================
  // LOAD TEACHER
  // ============================================================

  private loadTeacher(): void {

    if (!this.teacherId) {
      return;
    }

    this.teacherService
      .getTeacherById(this.teacherId)
      .subscribe({

        next: teacher => {
          this.teacher = teacher;
        },

        error: error => {

          console.error(
            'Failed to load teacher:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to load teacher details.';
        }
      });
  }


  // ============================================================
  // LOAD DOCUMENTS
  // ============================================================

  loadDocuments(): void {

    if (!this.teacherId) {
      return;
    }

    this.loading = true;

    this.errorMessage = '';

    this.documentService
      .getDocumentsByTeacher(this.teacherId)
      .subscribe({

        next: documents => {

          this.documents =
            documents ?? [];

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            'Failed to load teacher documents:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to load documents.';

          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }


  // ============================================================
  // CREATE
  // ============================================================

  addDocument(): void {

    if (!this.teacherId) {
      return;
    }

    this.router.navigate(
      ['/staff/documents/create'],
      {
        queryParams: {
          teacherId: this.teacherId
        }
      }
    );
  }


  // ============================================================
  // VIEW
  // ============================================================

  viewDocument(
    documentId: number
  ): void {

    this.router.navigate([
      '/staff/documents/view',
      documentId
    ]);
  }


  // ============================================================
  // EDIT
  // ============================================================

  editDocument(
    documentId: number
  ): void {

    this.router.navigate([
      '/staff/documents/edit',
      documentId
    ]);
  }


  // ============================================================
  // DELETE
  // ============================================================

  deleteDocument(
    document: StaffDocument
  ): void {

    const confirmed =
      window.confirm(
        `Delete ${document.documentTypeName || 'this document'}?`
      );

    if (!confirmed) {
      return;
    }

    this.documentService
      .deleteDocument(document.id)
      .subscribe({

        next: () => {

          this.successMessage =
            'Document deleted successfully.';

          this.loadDocuments();
        },

        error: error => {

          console.error(
            'Failed to delete document:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to delete document.';
        }
      });
  }


  // ============================================================
  // ACTIVATE / DEACTIVATE
  // ============================================================

  toggleActive(
    document: StaffDocument
  ): void {

    const request =
      document.active
        ? this.documentService.deactivateDocument(document.id)
        : this.documentService.activateDocument(document.id);

    request.subscribe({

      next: () => {
        this.loadDocuments();
      },

      error: error => {

        console.error(
          'Failed to update document status:',
          error
        );

        this.errorMessage =
          error?.error?.message ||
          'Unable to update document status.';
      }
    });
  }


  // ============================================================
  // COUNTS
  // ============================================================

  getVerifiedCount(): number {

    return this.documents.filter(
      document =>
        document.verificationStatus ===
        'VERIFIED'
    ).length;
  }


  getPendingCount(): number {

    return this.documents.filter(
      document =>
        document.verificationStatus ===
        'PENDING'
    ).length;
  }


  getRejectedCount(): number {

    return this.documents.filter(
      document =>
        document.verificationStatus ===
        'REJECTED'
    ).length;
  }


  // ============================================================
  // FILE SIZE
  // ============================================================

  getFileSize(
    size: number | null | undefined
  ): string {

    if (size === null || size === undefined || size <= 0) {
      return '-';
    }

    if (size < 1024) {
      return `${size} B`;
    }

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(
      size /
      (1024 * 1024)
    ).toFixed(1)} MB`;
  }


  // ============================================================
  // VERIFICATION LABEL
  // ============================================================

  getVerificationLabel(
    status: string
  ): string {

    switch (status) {

      case 'VERIFIED':
        return 'Verified';

      case 'REJECTED':
        return 'Rejected';

      default:
        return 'Pending';
    }
  }


  // ============================================================
  // BACK
  // ============================================================

  back(): void {

    this.router.navigate([
      '/staff/teachers'
    ]);
  }
}
