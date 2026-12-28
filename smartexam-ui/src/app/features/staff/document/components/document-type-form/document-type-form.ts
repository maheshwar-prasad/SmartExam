import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { StaffDocumentTypeService } from '../../services/staff-document-type.service';
import {
  StaffDocumentTypeRequest,
  StaffDocumentTypeUpdateRequest
} from '../../models/staff-document-type.model';

import { AuthService } from '../../../../../core/auth/auth';

@Component({
  selector: 'app-document-type-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  templateUrl: './document-type-form.html',
  styleUrl: './document-type-form.scss'
})
export class DocumentTypeFormComponent implements OnInit {

  private readonly authService = inject(AuthService);

  private get organizationId(): number {
    const organizationId = this.authService.getUser()?.organizationId;

    if (organizationId == null || !Number.isInteger(Number(organizationId)) || Number(organizationId) <= 0) {
      throw new Error('Organization information is missing. Please log in again.');
    }

    return Number(organizationId);
  }


  private readonly fb = inject(FormBuilder);

  private readonly service = inject(
    StaffDocumentTypeService
  );

  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  private readonly route = inject(
    ActivatedRoute
  );
  documentTypeForm!: FormGroup;

  documentTypeId: number | null = null;

  isEditMode = false;

  loading = false;

  saving = false;

  errorMessage = '';


  ngOnInit(): void {

    this.initializeForm();

    const id =
      this.route.snapshot.paramMap.get('id');

    if (id) {

      this.documentTypeId = Number(id);

      this.isEditMode = true;

      this.loadDocumentType();
    }
  }


  private initializeForm(): void {

    this.documentTypeForm =
      this.fb.group({

        name: [
          '',
          [
            Validators.required,
            Validators.maxLength(100)
          ]
        ],

        code: [
          '',
          [
            Validators.required,
            Validators.maxLength(50)
          ]
        ],

        description: [
          '',
          [
            Validators.maxLength(500)
          ]
        ],

        active: [
          true
        ]

      });
  }


  private loadDocumentType(): void {

    if (!this.documentTypeId) {
      return;
    }

    this.loading = true;

    this.errorMessage = '';

    this.service
      .getDocumentTypeById(
        this.documentTypeId
      )
      .subscribe({

        next: (documentType) => {

          this.documentTypeForm.patchValue({

            name: documentType.name,

            code: documentType.code,

            description:
              documentType.description ?? '',

            active: documentType.active

          });

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load document type',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to load document type.';

          this.loading = false;
          this.cdr.detectChanges();
        }

      });
  }


  isFieldInvalid(
    fieldName: string
  ): boolean {

    const control =
      this.documentTypeForm.get(fieldName);

    return !!control &&
      control.invalid &&
      (control.dirty || control.touched);
  }


  getFieldError(
    fieldName: string
  ): string {

    const control =
      this.documentTypeForm.get(fieldName);

    if (!control) {
      return '';
    }

    if (
      control.hasError('required')
    ) {

      return 'This field is required.';
    }

    if (
      control.hasError('maxlength')
    ) {

      const maxLength =
        control.getError('maxlength')
          ?.requiredLength;

      return `Maximum ${maxLength} characters allowed.`;
    }

    return '';
  }


  onSubmit(): void {

    if (this.documentTypeForm.invalid) {

      this.documentTypeForm.markAllAsTouched();

      return;
    }

    this.saving = true;

    this.errorMessage = '';

    const formValue =
      this.documentTypeForm.getRawValue();

    if (this.isEditMode &&
        this.documentTypeId) {

      const request:
        StaffDocumentTypeUpdateRequest = {

          organizationId:
            this.organizationId,

          name:
            formValue.name.trim(),

          code:
            formValue.code.trim().toUpperCase(),

          description:
            formValue.description?.trim() || null,

          active:
            formValue.active === true

        };

      this.service
        .updateDocumentType(
          this.documentTypeId,
          request
        )
        .subscribe({

          next: () => {

            this.saving = false;

            alert(
              'Document type updated successfully.'
            );

            this.router.navigate([
              '/staff/document-types'
            ]);
          },

          error: (error) => {

            console.error(
              'Failed to update document type',
              error
            );

            this.saving = false;

            this.errorMessage =
              error?.error?.message ??
              'Failed to update document type.';
          }

        });

      return;
    }


    const request:
      StaffDocumentTypeRequest = {

        organizationId:
          this.organizationId,

        name:
          formValue.name.trim(),

        code:
          formValue.code.trim().toUpperCase(),

        description:
          formValue.description?.trim() || null,

        active:
          formValue.active === true

      };


    this.service
      .createDocumentType(request)
      .subscribe({

        next: () => {

          this.saving = false;

          alert(
            'Document type created successfully.'
          );

          this.router.navigate([
            '/staff/document-types'
          ]);
        },

        error: (error) => {

          console.error(
            'Failed to create document type',
            error
          );

          this.saving = false;

          this.errorMessage =
            error?.error?.message ??
            'Failed to create document type.';
        }

      });
  }


  cancel(): void {

    this.router.navigate([
      '/staff/document-types'
    ]);
  }
}
