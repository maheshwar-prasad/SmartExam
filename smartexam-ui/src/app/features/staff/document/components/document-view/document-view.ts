import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { StaffDocument } from '../../models/staff-document.model';
import { StaffDocumentService } from '../../services/staff-document.service';

@Component({
  selector: 'app-document-view',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './document-view.html',
  styleUrl: './document-view.scss'
})
export class DocumentViewComponent implements OnInit {

  // ============================================================
  // Dependencies
  // ============================================================

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly documentService = inject(StaffDocumentService);
  private readonly cdr = inject(ChangeDetectorRef);

  // ============================================================
  // Component State
  // ============================================================

  document: StaffDocument | null = null;

  loading = true;
  uploading = false;
  downloading = false;
  deletingFile = false;

  selectedFile: File | null = null;

  /**
   * Temporary hardcoded user ID.
   * Replace this later with the logged-in user ID
   * from your authentication/session service.
   */
  readonly currentUserId = 1;

  /**
   * Maximum allowed file size: 5 MB.
   */
  readonly maxFileSize = 5 * 1024 * 1024;

  /**
   * Supported MIME types.
   */
  readonly allowedFileTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png'
  ];

  // ============================================================
  // Lifecycle
  // ============================================================

  ngOnInit(): void {

    const idParam =
      this.route.snapshot.paramMap.get('id');

    const id = Number(idParam);

    if (!idParam || !Number.isInteger(id) || id <= 0) {
      this.router.navigate(['/staff/documents']);
      return;
    }

    this.loadDocument(id);
  }

  // ============================================================
  // Load Document
  // ============================================================

  loadDocument(id: number): void {

    this.loading = true;

    this.documentService
      .getDocumentById(id)
      .subscribe({

        next: response => {

          this.document = response;
          this.loading = false;
          this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            'Failed to load staff document',
            error
          );

          this.loading = false;
          this.cdr.detectChanges();

          alert(
            this.getErrorMessage(
              error,
              'Failed to load staff document.'
            )
          );

          this.router.navigate([
            '/staff/documents'
          ]);
        }
      });
  }

  // ============================================================
  // File Selection
  // ============================================================

  onFileSelected(event: Event): void {

    const input =
      event.target as HTMLInputElement;

    if (!input.files ||
        input.files.length === 0) {

      this.selectedFile = null;
      return;
    }

    const file = input.files[0];

    // ----------------------------------------------------------
    // File Size Validation
    // ----------------------------------------------------------

    if (file.size > this.maxFileSize) {

      alert(
        'File size must not exceed 5 MB.'
      );

      input.value = '';
      this.selectedFile = null;

      return;
    }

    // ----------------------------------------------------------
    // File Type Validation
    // ----------------------------------------------------------

    if (!this.allowedFileTypes.includes(file.type)) {

      alert(
        'Only PDF, JPG, JPEG and PNG files are allowed.'
      );

      input.value = '';
      this.selectedFile = null;

      return;
    }

    // ----------------------------------------------------------
    // Extension Validation
    // ----------------------------------------------------------

    const extension =
      this.getFileExtension(file.name);

    const allowedExtensions = [
      'pdf',
      'jpg',
      'jpeg',
      'png'
    ];

    if (!allowedExtensions.includes(extension)) {

      alert(
        'Invalid file extension. ' +
        'Allowed extensions are PDF, JPG, JPEG and PNG.'
      );

      input.value = '';
      this.selectedFile = null;

      return;
    }

    this.selectedFile = file;
  }

  // ============================================================
  // Upload / Replace File
  // ============================================================

  uploadFile(): void {

    if (!this.document) {
      return;
    }

    if (!this.selectedFile) {
      alert('Please select a file first.');
      return;
    }

    if (this.uploading) {
      return;
    }

    this.uploading = true;

    this.documentService
      .uploadFile(
        this.document.id,
        this.selectedFile
      )
      .subscribe({

        next: response => {

          this.document = response;

          this.selectedFile = null;

          this.uploading = false;

          this.resetFileInput();

          alert(
            'File uploaded successfully.'
          );
        },

        error: error => {

          console.error(
            'Failed to upload document file',
            error
          );

          this.uploading = false;

          alert(
            this.getErrorMessage(
              error,
              'Failed to upload document file.'
            )
          );
        }
      });
  }

  // ============================================================
  // Download File
  // ============================================================

  downloadFile(): void {

    if (!this.document) {
      return;
    }

    if (!this.document.fileName) {
      alert(
        'No file is available for download.'
      );
      return;
    }

    if (this.downloading) {
      return;
    }

    this.downloading = true;

    this.documentService
      .downloadFile(this.document.id)
      .subscribe({

        next: blob => {

          try {

            const url =
              window.URL.createObjectURL(blob);

            const anchor =
              window.document.createElement('a');

            anchor.href = url;

            anchor.download =
              this.document?.fileName ||
              'staff-document';

            anchor.style.display = 'none';

            window.document.body.appendChild(
              anchor
            );

            anchor.click();

            window.document.body.removeChild(
              anchor
            );

            window.URL.revokeObjectURL(url);

          } catch (error) {

            console.error(
              'Failed to process downloaded file',
              error
            );

            alert(
              'Failed to download document file.'
            );
          }

          this.downloading = false;
        },

        error: error => {

          console.error(
            'Failed to download document file',
            error
          );

          this.downloading = false;

          alert(
            this.getErrorMessage(
              error,
              'Failed to download document file.'
            )
          );
        }
      });
  }

  // ============================================================
  // Delete File
  // ============================================================

  deleteFile(): void {

    if (!this.document) {
      return;
    }

    if (!this.document.fileName) {
      alert(
        'No uploaded file is available.'
      );
      return;
    }

    if (this.deletingFile) {
      return;
    }

    const confirmed =
      window.confirm(
        'Are you sure you want to delete the uploaded file?'
      );

    if (!confirmed) {
      return;
    }

    this.deletingFile = true;

    this.documentService
      .deleteFile(this.document.id)
      .subscribe({

        next: () => {

          if (this.document) {

            this.document = {
              ...this.document,

              fileName: null,
              fileType: null,
              fileSize: null
            };
          }

          this.selectedFile = null;

          this.resetFileInput();

          this.deletingFile = false;

          alert(
            'File deleted successfully.'
          );
        },

        error: error => {

          console.error(
            'Failed to delete document file',
            error
          );

          this.deletingFile = false;

          alert(
            this.getErrorMessage(
              error,
              'Failed to delete document file.'
            )
          );
        }
      });
  }

  // ============================================================
  // File Size
  // ============================================================

  getFileSize(): string {

    if (!this.document?.fileSize) {
      return '-';
    }

    const bytes =
      this.document.fileSize;

    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(
      bytes /
      (1024 * 1024)
    ).toFixed(2)} MB`;
  }

  // ============================================================
  // Edit
  // ============================================================

  edit(): void {

    if (!this.document) {
      return;
    }

    this.router.navigate([
      '/staff/documents/edit',
      this.document.id
    ]);
  }

  // ============================================================
  // Back
  // ============================================================

  back(): void {

    this.router.navigate([
      '/staff/documents'
    ]);
  }

  // ============================================================
  // Verify Document
  // ============================================================

  verify(): void {

    if (!this.document) {
      return;
    }

    const confirmed =
      window.confirm(
        'Are you sure you want to verify this document?'
      );

    if (!confirmed) {
      return;
    }

    this.documentService
      .verifyDocument(
        this.document.id,
        this.currentUserId,
        'Document verified'
      )
      .subscribe({

        next: response => {

          this.document = response;

          alert(
            'Document verified successfully.'
          );
        },

        error: error => {

          console.error(
            'Failed to verify document',
            error
          );

          alert(
            this.getErrorMessage(
              error,
              'Failed to verify document.'
            )
          );
        }
      });
  }

  // ============================================================
  // Reject Document
  // ============================================================

  reject(): void {

    if (!this.document) {
      return;
    }

    const comments =
      window.prompt(
        'Enter rejection comments:'
      );

    if (comments === null) {
      return;
    }

    const trimmedComments =
      comments.trim();

    if (!trimmedComments) {

      alert(
        'Rejection comments are required.'
      );

      return;
    }

    this.documentService
      .rejectDocument(
        this.document.id,
        this.currentUserId,
        trimmedComments
      )
      .subscribe({

        next: response => {

          this.document = response;

          alert(
            'Document rejected successfully.'
          );
        },

        error: error => {

          console.error(
            'Failed to reject document',
            error
          );

          alert(
            this.getErrorMessage(
              error,
              'Failed to reject document.'
            )
          );
        }
      });
  }

  // ============================================================
  // Activate Document
  // ============================================================

  activate(): void {

    if (!this.document) {
      return;
    }

    this.documentService
      .activateDocument(
        this.document.id
      )
      .subscribe({

        next: response => {

          this.document = response;

          alert(
            'Document activated successfully.'
          );
        },

        error: error => {

          console.error(
            'Failed to activate document',
            error
          );

          alert(
            this.getErrorMessage(
              error,
              'Failed to activate document.'
            )
          );
        }
      });
  }

  // ============================================================
  // Deactivate Document
  // ============================================================

  deactivate(): void {

    if (!this.document) {
      return;
    }

    const confirmed =
      window.confirm(
        'Are you sure you want to deactivate this document?'
      );

    if (!confirmed) {
      return;
    }

    this.documentService
      .deactivateDocument(
        this.document.id
      )
      .subscribe({

        next: response => {

          this.document = response;

          alert(
            'Document deactivated successfully.'
          );
        },

        error: error => {

          console.error(
            'Failed to deactivate document',
            error
          );

          alert(
            this.getErrorMessage(
              error,
              'Failed to deactivate document.'
            )
          );
        }
      });
  }

  // ============================================================
  // Reset File Input
  // ============================================================

  private resetFileInput(): void {

    const input =
      window.document.getElementById(
        'documentFileInput'
      ) as HTMLInputElement | null;

    if (input) {
      input.value = '';
    }
  }

  // ============================================================
  // File Extension
  // ============================================================

  private getFileExtension(
    fileName: string
  ): string {

    const lastDotIndex =
      fileName.lastIndexOf('.');

    if (lastDotIndex === -1) {
      return '';
    }

    return fileName
      .substring(lastDotIndex + 1)
      .toLowerCase();
  }

  // ============================================================
  // Error Message
  // ============================================================

  private getErrorMessage(
    error: any,
    fallbackMessage: string
  ): string {

    if (
      error?.error?.message &&
      typeof error.error.message === 'string'
    ) {
      return error.error.message;
    }

    if (
      error?.error?.error &&
      typeof error.error.error === 'string'
    ) {
      return error.error.error;
    }

    if (
      error?.message &&
      typeof error.message === 'string'
    ) {
      return error.message;
    }

    return fallbackMessage;
  }
}
