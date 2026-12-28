import {
  Component,
  ChangeDetectorRef,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

import { StudentDocumentService } from './student-document.service';
import { StudentService } from '../student.service';

import { Student } from '../student.model';


@Component({
  selector: 'app-student-document-upload',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],

  templateUrl: './student-document-upload.html',
  styleUrl: './student-document-upload.scss'
})
export class StudentDocumentUpload implements OnInit {

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly documentService =
    inject(StudentDocumentService);

  private readonly studentService =
    inject(StudentService);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // ============================================================
  // Selected student
  // ============================================================

  studentId!: number;

  student: Student | null = null;


  // ============================================================
  // Document fields
  // ============================================================

  documentType = '';

  documentName = '';

  documentNumber = '';

  remarks = '';

  selectedFile: File | null = null;


  // ============================================================
  // UI state
  // ============================================================

  uploading = false;

  errorMessage = '';

  successMessage = '';


  // ============================================================
  // Document Types
  // ============================================================

  documentTypes = [

    'AADHAAR_CARD',

    'ADDRESS_PROOF',

    'BIRTH_CERTIFICATE',

    'CASTE_CERTIFICATE',

    'ID_PROOF',

    'INCOME_CERTIFICATE',

    'MARKSHEET',

    'MEDICAL_CERTIFICATE',

    'OTHER',

    'PHOTOGRAPH',

    'PREVIOUS_SCHOOL_CERTIFICATE',

    'TRANSFER_CERTIFICATE'

  ];


  // ============================================================
  // Initialize
  // ============================================================

  ngOnInit(): void {

    const id =
      Number(
        this.route.snapshot.paramMap.get(
          'studentId'
        )
      );


    if (!id || Number.isNaN(id)) {

      this.errorMessage =
        'Invalid student selected.';

      return;
    }


    this.studentId = id;

    this.loadStudent();
  }


  // ============================================================
  // Load Student
  // ============================================================

  private loadStudent(): void {

    this.studentService
      .getStudentById(this.studentId)
      .subscribe({

        next: (student) => {

          this.student = student;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load student:',
            error
          );

          this.errorMessage =
            'Unable to load student information.';

          this.cdr.detectChanges();
        }

      });
  }


  // ============================================================
  // File Selected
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

      return;
    }


    const file =
      input.files[0];


    // Maximum 10 MB

    if (
      file.size >
      10 * 1024 * 1024
    ) {

      this.errorMessage =
        'File size must not exceed 10 MB.';

      this.selectedFile = null;

      input.value = '';

      this.cdr.detectChanges();

      return;
    }


    // Allowed file types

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

      this.errorMessage =
        'Only PDF, JPG and PNG files are allowed.';

      this.selectedFile = null;

      input.value = '';

      this.cdr.detectChanges();

      return;
    }


    this.selectedFile = file;

    this.errorMessage = '';

    this.cdr.detectChanges();
  }


  // ============================================================
  // Upload Document
  // ============================================================

  upload(): void {

    this.errorMessage = '';

    this.successMessage = '';


    if (!this.studentId) {

      this.errorMessage =
        'No student selected.';

      return;
    }


    if (!this.documentType) {

      this.errorMessage =
        'Please select document type.';

      return;
    }


    if (!this.documentName.trim()) {

      this.errorMessage =
        'Document name is required.';

      return;
    }


    if (!this.selectedFile) {

      this.errorMessage =
        'Please select a file.';

      return;
    }


    this.uploading = true;


    this.documentService
      .upload(

        this.studentId,

        this.documentType,

        this.documentName,

        this.documentNumber,

        this.remarks,

        this.selectedFile

      )
      .subscribe({

        next: (response) => {

          console.log(
            'Document uploaded successfully:',
            response
          );


          this.uploading = false;

          this.successMessage =
            'Document uploaded successfully.';

          this.cdr.detectChanges();


          setTimeout(() => {

            this.router.navigate([
              '/students/documents',
              this.studentId
            ]);

          }, 800);

        },


        error: (error) => {

          console.error(
            'Document upload failed:',
            error
          );


          this.uploading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to upload document.';

          this.cdr.detectChanges();
        }

      });
  }


  // ============================================================
  // Cancel
  // ============================================================

  cancel(): void {

    this.router.navigate([
      '/students/documents',
      this.studentId
    ]);
  }

}
