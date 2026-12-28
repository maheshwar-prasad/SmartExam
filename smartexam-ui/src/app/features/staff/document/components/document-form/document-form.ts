import { CommonModule } from '@angular/common';
import { Component, OnInit, inject ,ChangeDetectorRef } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {
  ActivatedRoute,
  Router
} from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import {
  StaffDocument,
  StaffDocumentRequest,
  StaffDocumentUpdateRequest
} from '../../models/staff-document.model';

import {
  StaffDocumentService
} from '../../services/staff-document.service';

import {
  StaffDocumentType
} from '../../models/staff-document-type.model';

import {
  StaffDocumentTypeService
} from '../../services/staff-document-type.service';

import {
  Teacher
} from '../../../teacher/models/teacher.model';

import {
  TeacherService
} from '../../../teacher/services/teacher.service';

import { AuthService } from '../../../../../core/auth/auth';

@Component({
  selector: 'app-document-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  templateUrl: './document-form.html',
  styleUrl: './document-form.scss'
})
export class DocumentFormComponent implements OnInit {

  private readonly authService = inject(AuthService);

  private get organizationId(): number {
    const organizationId = this.authService.getUser()?.organizationId;

    if (organizationId == null || !Number.isInteger(Number(organizationId)) || Number(organizationId) <= 0) {
      throw new Error('Organization information is missing. Please log in again.');
    }

    return Number(organizationId);
  }


  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  private readonly documentService =
    inject(StaffDocumentService);

  private readonly documentTypeService =
    inject(StaffDocumentTypeService);

  private readonly teacherService =
    inject(TeacherService);

  // ============================================================
  // State
  // ============================================================

  documentId: number | null = null;

  teacherId: number | null = null;

  teacher: Teacher | null = null;

  teachers: Teacher[] = [];

  document: StaffDocument | null = null;

  documentTypes: StaffDocumentType[] = [];

  selectedFile: File | null = null;

  loading = false;
  saving = false;
  loadingTeacher = false;
  loadingTeachers = false;
  loadingDocumentTypes = false;

  isEditMode = false;
  // ============================================================
  // Form
  // ============================================================

  form = this.fb.nonNullable.group({

    teacherId: [
      0,
      [
        Validators.required,
        Validators.min(1)
      ]
    ],

    documentTypeId: [
      0,
      [
        Validators.required,
        Validators.min(1)
      ]
    ],

    documentNumber: [
      '',
      [
        Validators.maxLength(100)
      ]
    ],

    documentName: [
      '',
      [
        Validators.required,
        Validators.maxLength(255)
      ]
    ],

    issueDate: [
      ''
    ],

    expiryDate: [
      ''
    ],

    description: [
      '',
      [
        Validators.maxLength(1000)
      ]
    ],

    active: [
      true
    ]
  });

  // ============================================================
  // Lifecycle
  // ============================================================

  ngOnInit(): void {

    this.documentId =
      this.getDocumentId();

    this.isEditMode =
      this.documentId !== null;

    this.teacherId =
      this.getTeacherIdFromQuery();

    this.loadDocumentTypes();

    if (this.isEditMode) {

      this.loadDocument(
        this.documentId!
      );

    } else if (this.teacherId) {

      // Opened from a teacher's own Documents page.
      // Keep that teacher preselected and load only that teacher.
      this.form.patchValue({
        teacherId: this.teacherId
      });

      this.loadTeacher(this.teacherId);

    } else {

      // Opened from the general Staff Documents page.
      // Provide a tenant-scoped teacher selector.
      this.loadTeachers();
    }
  }

  // ============================================================
  // Document ID
  // ============================================================

  private getDocumentId(): number | null {

    const idParam =
      this.route.snapshot.paramMap.get('id');

    if (!idParam) {
      return null;
    }

    const id = Number(idParam);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return null;
    }

    return id;
  }

  // ============================================================
  // Teacher ID
  // ============================================================

  private getTeacherIdFromQuery(): number | null {

    const queryTeacherId =
      this.route.snapshot.queryParamMap.get('teacherId') ??
      this.route.snapshot.paramMap.get('teacherId');

    if (!queryTeacherId) {
      return null;
    }

    const id =
      Number(queryTeacherId);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return null;
    }

    return id;
  }

  // ============================================================
  // Load Teacher
  // ============================================================

  private loadTeachers(): void {

    this.loadingTeachers = true;

    this.teacherService
      .getTeachers()
      .subscribe({

        next: response => {

          const organizationId = this.organizationId;

          this.teachers = (response ?? [])
            .filter(teacher =>
              Number(teacher.organizationId) === organizationId &&
              teacher.active === true
            )
            .sort((a, b) =>
              `${a.firstName} ${a.lastName}`
                .localeCompare(`${b.firstName} ${b.lastName}`)
            );

          this.loadingTeachers = false;
          this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            'Failed to load organization teachers',
            error
          );

          this.loadingTeachers = false;
          this.cdr.detectChanges();

          alert(
            error?.error?.message ||
            'Failed to load teachers for your organization.'
          );
        }
      });
  }

  onTeacherChange(teacherId: number | string): void {

    const id = Number(teacherId);

    if (!Number.isInteger(id) || id <= 0) {
      this.teacherId = null;
      this.teacher = null;
      this.form.patchValue({ teacherId: 0 });
      return;
    }

    const selectedTeacher = this.teachers.find(
      teacher => teacher.id === id
    );

    if (!selectedTeacher) {
      alert('Please select a valid teacher from your organization.');
      this.form.patchValue({ teacherId: 0 });
      this.teacherId = null;
      this.teacher = null;
      return;
    }

    this.teacherId = id;
    this.teacher = selectedTeacher;
    this.form.patchValue({ teacherId: id });
  }

  get isTeacherLocked(): boolean {
    return this.isEditMode || this.getTeacherIdFromQuery() !== null;
  }

  private loadTeacher(
    teacherId: number
  ): void {

    this.loadingTeacher = true;

    this.teacherService
      .getTeacherById(teacherId)
      .subscribe({

        next: teacher => {

          if (Number(teacher.organizationId) !== this.organizationId) {
            this.teacher = null;
            this.loadingTeacher = false;
            this.form.patchValue({ teacherId: 0 });
            this.teacherId = null;
            this.cdr.detectChanges();
            alert('This teacher does not belong to your organization.');
            return;
          }

          this.teacher = teacher;

          this.loadingTeacher = false;
          this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            'Failed to load teacher',
            error
          );

          this.loadingTeacher = false;
          this.cdr.detectChanges();

          alert(
            error?.error?.message ||
            'Failed to load teacher.'
          );
        }
      });
  }

  // ============================================================
  // Load Document Types
  // ============================================================

  private loadDocumentTypes(): void {

    this.loadingDocumentTypes = true;

    this.documentTypeService
      .getDocumentTypesByOrganization(
        this.organizationId
      )
      .subscribe({

        next: response => {

          this.documentTypes =
            (response ?? [])
              .filter(
                documentType =>
                  documentType.active === true
              );

          this.loadingDocumentTypes = false;
        },

        error: error => {

          console.error(
            'Failed to load document types',
            error
          );

          this.loadingDocumentTypes = false;

          alert(
            error?.error?.message ||
            'Failed to load document types.'
          );
        }
      });
  }

  // ============================================================
  // Load Existing Document
  // ============================================================

  private loadDocument(
    id: number
  ): void {

    this.loading = true;

    this.documentService
      .getDocumentById(id)
      .subscribe({

        next: response => {

          this.document = response;

          this.teacherId =
            response.teacherId;

          this.loadTeacher(
            response.teacherId
          );

          this.form.patchValue({

            teacherId:
              response.teacherId,

            documentTypeId:
              response.documentTypeId,

            documentNumber:
              response.documentNumber || '',

            documentName:
              response.documentName || '',

            issueDate:
              response.issueDate || '',

            expiryDate:
              response.expiryDate || '',

            description:
              response.description || '',

            active:
              response.active
          });

          this.loading = false;
        },

        error: error => {

          console.error(
            'Failed to load staff document',
            error
          );

          this.loading = false;

          alert(
            error?.error?.message ||
            'Failed to load staff document.'
          );

          this.back();
        }
      });
  }

  // ============================================================
  // File Selection
  // ============================================================

  onFileSelected(
    event: Event
  ): void {

    const input =
      event.target as HTMLInputElement;

    if (
      !input.files ||
      input.files.length === 0
    ) {
      this.selectedFile = null;
      return;
    }

    const file =
      input.files[0];

    const maxSize =
      5 * 1024 * 1024;

    if (file.size > maxSize) {

      alert(
        'File size must not exceed 5 MB.'
      );

      input.value = '';

      this.selectedFile = null;

      return;
    }

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png'
    ];

    if (
      !allowedTypes.includes(
        file.type
      )
    ) {

      alert(
        'Only PDF, JPG, JPEG and PNG files are allowed.'
      );

      input.value = '';

      this.selectedFile = null;

      return;
    }

    this.selectedFile = file;
  }

  // ============================================================
  // Submit
  // ============================================================

  submit(): void {

    if (this.saving) {
      return;
    }

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      return;
    }

    if (
      this.isEditMode &&
      !this.documentId
    ) {
      return;
    }

    this.saving = true;

    if (this.isEditMode) {
      this.updateDocument();
    } else {
      this.createDocument();
    }
  }

  // ============================================================
  // Create
  // ============================================================

  private createDocument(): void {

    const value =
      this.form.getRawValue();

    const request:
      StaffDocumentRequest = {

        organizationId:
          this.organizationId,

        teacherId:
          value.teacherId,

        documentTypeId:
          value.documentTypeId,

        documentNumber:
          value.documentNumber.trim() ||
          null,

        documentName:
          value.documentName.trim(),

        issueDate:
          value.issueDate || null,

        expiryDate:
          value.expiryDate || null,

        description:
          value.description.trim() ||
          null,

        active:
          value.active
      };

    this.documentService
      .createDocument(request)
      .subscribe({

        next: response => {

          this.saving = false;

          // ----------------------------------------------------
          // If user selected a file during creation,
          // upload it after document metadata is created.
          // ----------------------------------------------------

          if (this.selectedFile) {

            this.uploadCreatedDocumentFile(
              response.id
            );

            return;
          }

          alert(
            'Staff document created successfully.'
          );

          this.navigateAfterSave(
            value.teacherId
          );
        },

        error: error => {

          console.error(
            'Failed to create staff document',
            error
          );

          this.saving = false;

          alert(
            error?.error?.message ||
            'Failed to create staff document.'
          );
        }
      });
  }

  // ============================================================
  // Upload File After Create
  // ============================================================

  private uploadCreatedDocumentFile(
    documentId: number
  ): void {

    if (!this.selectedFile) {
      return;
    }

    this.saving = true;

    this.documentService
      .uploadFile(
        documentId,
        this.selectedFile
      )
      .subscribe({

        next: () => {

          this.saving = false;

          this.selectedFile = null;

          alert(
            'Staff document created and file uploaded successfully.'
          );

          this.navigateAfterSave(
            this.form.controls.teacherId.value
          );
        },

        error: error => {

          console.error(
            'Document created but file upload failed',
            error
          );

          this.saving = false;

          alert(
            'Document was created, but file upload failed. ' +
            'You can upload the file from the document view.'
          );

          this.navigateAfterSave(
            this.form.controls.teacherId.value
          );
        }
      });
  }

  // ============================================================
  // Update
  // ============================================================

  private updateDocument(): void {

    const value =
      this.form.getRawValue();

    const request:
      StaffDocumentUpdateRequest = {

        organizationId:
          this.organizationId,

        teacherId:
          value.teacherId,

        documentTypeId:
          value.documentTypeId,

        documentNumber:
          value.documentNumber.trim() ||
          null,

        documentName:
          value.documentName.trim(),

        issueDate:
          value.issueDate || null,

        expiryDate:
          value.expiryDate || null,

        description:
          value.description.trim() ||
          null,

        active:
          value.active
      };

    this.documentService
      .updateDocument(
        this.documentId!,
        request
      )
      .subscribe({

        next: response => {

          this.document = response;

          if (this.selectedFile) {

            this.uploadUpdatedDocumentFile();

            return;
          }

          this.saving = false;

          alert(
            'Staff document updated successfully.'
          );

          this.navigateAfterSave(
            value.teacherId
          );
        },

        error: error => {

          console.error(
            'Failed to update staff document',
            error
          );

          this.saving = false;

          alert(
            error?.error?.message ||
            'Failed to update staff document.'
          );
        }
      });
  }

  // ============================================================
  // Upload File After Update
  // ============================================================

  private uploadUpdatedDocumentFile(): void {

    if (
      !this.documentId ||
      !this.selectedFile
    ) {
      this.saving = false;
      return;
    }

    this.saving = true;

    this.documentService
      .uploadFile(
        this.documentId,
        this.selectedFile
      )
      .subscribe({

        next: () => {

          this.saving = false;

          this.selectedFile = null;

          alert(
            'Staff document updated and file replaced successfully.'
          );

          this.navigateAfterSave(
            this.form.controls.teacherId.value
          );
        },

        error: error => {

          console.error(
            'Document updated but file upload failed',
            error
          );

          this.saving = false;

          alert(
            'Document details were updated, but file upload failed.'
          );

          this.navigateAfterSave(
            this.form.controls.teacherId.value
          );
        }
      });
  }

  // ============================================================
  // Navigate After Save
  // ============================================================

  private navigateAfterSave(
    teacherId: number
  ): void {

    this.router.navigate([
      '/staff/teachers',
      teacherId,
      'documents'
    ]);
  }

  // ============================================================
  // Cancel / Back
  // ============================================================

  back(): void {

    if (this.teacherId) {

      this.router.navigate([
        '/staff/teachers',
        this.teacherId,
        'documents'
      ]);

      return;
    }

    this.router.navigate([
      '/staff/documents'
    ]);
  }

  // ============================================================
  // Form Helpers
  // ============================================================

  isInvalid(
    controlName: string
  ): boolean {

    const control =
      this.form.get(controlName);

    return !!(
      control &&
      control.invalid &&
      control.touched
    );
  }

  getControlError(
    controlName: string
  ): string {

    const control =
      this.form.get(controlName);

    if (!control || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required.';
    }

    if (control.errors['min']) {
      return 'Please select a valid value.';
    }

    if (control.errors['maxlength']) {
      return 'Maximum length exceeded.';
    }

    return 'Invalid value.';
  }
}
