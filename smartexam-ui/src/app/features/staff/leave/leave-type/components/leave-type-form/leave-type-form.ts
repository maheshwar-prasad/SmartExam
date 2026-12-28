import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from '../../../../../../core/auth/auth';
import { LeaveTypeService } from '../../services/leave-type.service';
import {
  LeaveTypeRequest,
  LeaveTypeUpdateRequest
} from '../../models/leave-type.model';

@Component({
  selector: 'app-leave-type-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  templateUrl: './leave-type-form.html',
  styleUrl: './leave-type-form.scss'
})
export class LeaveTypeFormComponent implements OnInit {

  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly leaveTypeService = inject(LeaveTypeService);
  private readonly cdr = inject(ChangeDetectorRef);

  organizationId: number | null = null;

  leaveTypeForm: FormGroup = this.createForm();

  leaveTypeId: number | null = null;
  isEditMode = false;

  loading = false;
  submitting = false;

  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    const user = this.authService.getUser();
    const organizationId = Number(user?.organizationId);

    if (!user?.userId || !Number.isInteger(organizationId) || organizationId <= 0) {
      this.errorMessage =
        'Your organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = organizationId;

    this.resolveMode();

    if (this.isEditMode && this.leaveTypeId) {
      this.loadLeaveType(this.leaveTypeId);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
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

      daysPerYear: [
        0,
        [
          Validators.required,
          Validators.min(0)
        ]
      ],

      carryForwardAllowed: [
        false
      ],

      maxCarryForwardDays: [
        null,
        [
          Validators.min(0)
        ]
      ],

      requiresApproval: [
        true
      ],

      active: [
        true
      ]
    });
  }

  private resolveMode(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.isEditMode = false;
      this.leaveTypeId = null;
      return;
    }

    const parsedId = Number(id);

    if (
      Number.isNaN(parsedId) ||
      parsedId <= 0
    ) {
      this.errorMessage = 'Invalid leave type ID.';
      this.isEditMode = false;
      this.leaveTypeId = null;
      return;
    }

    this.leaveTypeId = parsedId;
    this.isEditMode = true;
  }

  private loadLeaveType(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    console.log('Loading leave type:', id);

    this.leaveTypeService
      .getLeaveTypeById(id)
      .subscribe({
        next: leaveType => {
          console.log('Leave type response:', leaveType);

          this.leaveTypeForm.patchValue({
            name: leaveType.name ?? '',
            code: leaveType.code ?? '',
            description: leaveType.description ?? '',
            daysPerYear: leaveType.daysPerYear ?? 0,
            carryForwardAllowed:
              leaveType.carryForwardAllowed ?? false,
            maxCarryForwardDays:
              leaveType.maxCarryForwardDays ?? null,
            requiresApproval:
              leaveType.requiresApproval ?? true,
            active:
              leaveType.active ?? true
          });

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: error => {
          console.error(
            'Error loading leave type:',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            error?.message ??
            'Unable to load leave type.';

          this.loading = false;
        }
      });
  }

  getFieldError(fieldName: string): string {

    const control =
      this.leaveTypeForm.get(fieldName);

    if (!control || !control.touched) {
      return '';
    }

    if (control.hasError('required')) {
      return `${this.getFieldLabel(fieldName)} is required.`;
    }

    if (control.hasError('maxlength')) {
      return `${this.getFieldLabel(fieldName)} is too long.`;
    }

    if (control.hasError('min')) {
      return `${this.getFieldLabel(fieldName)} cannot be negative.`;
    }

    return '';
  }

  isFieldInvalid(fieldName: string): boolean {

    const control =
      this.leaveTypeForm.get(fieldName);

    return !!(
      control &&
      control.invalid &&
      control.touched
    );
  }

  private getFieldLabel(fieldName: string): string {

    const labels: Record<string, string> = {
      name: 'Leave type name',
      code: 'Leave type code',
      description: 'Description',
      daysPerYear: 'Days per year',
      maxCarryForwardDays:
        'Maximum carry forward days'
    };

    return labels[fieldName] ?? fieldName;
  }

  onCarryForwardChange(): void {

    const allowed =
      this.leaveTypeForm.get(
        'carryForwardAllowed'
      )?.value;

    const maxControl =
      this.leaveTypeForm.get(
        'maxCarryForwardDays'
      );

    if (!allowed) {

      maxControl?.setValue(null);
      maxControl?.clearValidators();

    } else {

      maxControl?.setValidators([
        Validators.min(0)
      ]);
    }

    maxControl?.updateValueAndValidity();
  }

  onSubmit(): void {

    if (!this.organizationId) {
      this.errorMessage =
        'Your organization information is missing. Please log in again.';
      return;
    }

    if (this.leaveTypeForm.invalid) {

      this.leaveTypeForm.markAllAsTouched();

      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formValue =
      this.leaveTypeForm.getRawValue();

    if (this.isEditMode && this.leaveTypeId) {

      const request: LeaveTypeUpdateRequest = {
        organizationId: this.organizationId,
        name: formValue.name?.trim(),
        code: formValue.code?.trim().toUpperCase(),
        description:
          formValue.description?.trim() || null,
        daysPerYear:
          Number(formValue.daysPerYear),
        carryForwardAllowed:
          formValue.carryForwardAllowed === true,
        maxCarryForwardDays:
          formValue.carryForwardAllowed === true &&
          formValue.maxCarryForwardDays !== null
            ? Number(formValue.maxCarryForwardDays)
            : null,
        requiresApproval:
          formValue.requiresApproval === true,
        active:
          formValue.active === true
      };

      this.leaveTypeService
        .updateLeaveType(
          this.leaveTypeId,
          request
        )
        .subscribe({
          next: () => {
            this.submitting = false;
            alert('Leave type updated successfully.');
            this.router.navigate([
              '/staff/leave/leave-type'
            ]);
          },

          error: error => {

            console.error(
              'Error updating leave type:',
              error
            );

            this.errorMessage =
              error?.error?.message ??
              error?.message ??
              'Unable to update leave type.';

            this.submitting = false;
          }
        });

      return;
    }

    const request: LeaveTypeRequest = {
      organizationId: this.organizationId,
      name: formValue.name?.trim(),
      code: formValue.code?.trim().toUpperCase(),
      description:
        formValue.description?.trim() || null,
      daysPerYear:
        Number(formValue.daysPerYear),
      carryForwardAllowed:
        formValue.carryForwardAllowed === true,
      maxCarryForwardDays:
        formValue.carryForwardAllowed === true &&
        formValue.maxCarryForwardDays !== null
          ? Number(formValue.maxCarryForwardDays)
          : null,
      requiresApproval:
        formValue.requiresApproval === true,
      active:
        formValue.active === true
    };

    this.leaveTypeService
      .createLeaveType(request)
      .subscribe({
        next: () => {

          this.submitting = false;

          this.router.navigate([
            '/staff/leave/leave-type'
          ]);
        },

        error: error => {

          console.error(
            'Error creating leave type:',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            error?.message ??
            'Unable to create leave type.';

          this.submitting = false;
        }
      });
  }

  cancel(): void {

    this.router.navigate([
      '/staff/leave/leave-type'
    ]);
  }

  get pageTitle(): string {
    return this.isEditMode
      ? 'Edit Leave Type'
      : 'Create Leave Type';
  }

  get submitButtonText(): string {
    if (this.submitting) {
      return this.isEditMode
        ? 'Updating...'
        : 'Creating...';
    }

    return this.isEditMode
      ? 'Update Leave Type'
      : 'Create Leave Type';
  }
}
