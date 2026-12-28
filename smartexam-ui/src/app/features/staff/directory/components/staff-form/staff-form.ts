import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy,ChangeDetectorRef ,inject} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import {
  EmploymentType,
  StaffCreateRequest,
  StaffResponse,
  StaffStatus,
  StaffType
} from '../../models/staff.model';

import { StaffService } from '../../services/staff.service';

@Component({
  selector: 'app-staff-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './staff-form.html',
  styleUrls: ['./staff-form.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StaffFormComponent implements OnInit {

  private readonly cdr = inject(ChangeDetectorRef);
  staffForm!: FormGroup;

  isEditMode = false;
  staffId: number | null = null;

  loading = false;
  saving = false;

  errorMessage = '';

  selectedPhoto: File | null = null;
  photoPreviewUrl: string | null = null;
  existingPhotoUrl: string | null = null;
  photoError = '';

  readonly staffTypes: StaffType[] = [
    'TEACHING',
    'NON_TEACHING',
    'ADMINISTRATIVE',
    'SUPPORT'
  ];

  readonly employmentTypes: EmploymentType[] = [
    'FULL_TIME',
    'PART_TIME',
    'CONTRACT',
    'TEMPORARY',
    'INTERN'
  ];

  readonly statuses: StaffStatus[] = [
    'ACTIVE',
    'INACTIVE',
    'ON_LEAVE',
    'RESIGNED',
    'TERMINATED'
  ];
  readonly genders: string[] = [
    'MALE',
    'FEMALE',
    'OTHER'
  ];
  constructor(
    private readonly fb: FormBuilder,
    private readonly staffService: StaffService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.buildForm();

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.staffId = Number(id);
      this.isEditMode = true;

      this.loadStaff(this.staffId);
    }
  }

  private buildForm(): void {
    this.staffForm = this.fb.group({
      staffCode: ['', Validators.required],
      employeeCode: [''],

      firstName: ['', Validators.required],
      middleName: [''],
      lastName: ['', Validators.required],

      gender: [''],
      dateOfBirth: [''],

      email: ['', [Validators.email]],
      phone: [''],
      alternatePhone: [''],

      designation: [''],
      departmentId: [null],

      staffType: ['TEACHING', Validators.required],
      employmentType: ['FULL_TIME', Validators.required],

      joiningDate: [''],
      qualification: [''],
      experienceYears: [null],

      address: [''],
      city: [''],
      state: [''],
      country: [''],
      postalCode: [''],

      emergencyContactName: [''],
      emergencyContactPhone: [''],
      emergencyContactRelation: [''],

      status: ['ACTIVE']
    });
  }

  /**
   * Load staff details for Edit mode
   */
  private loadStaff(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.staffService.getStaffById(id).subscribe({
      next: (staff: StaffResponse) => {

        console.log('EDIT STAFF RESPONSE:', staff);

        this.patchStaffForm(staff);

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Failed to load staff:', error);

        this.loading = false;
        this.cdr.detectChanges();
        this.errorMessage =
          error?.error?.message ||
          'Unable to load staff information.';

      }
    });
  }

  /**
   * Populate form from API response
   */
  private patchStaffForm(staff: StaffResponse): void {

    this.staffForm.patchValue({
      staffCode: staff.staffCode ?? '',
      employeeCode: staff.employeeCode ?? '',

      firstName: staff.firstName ?? '',
      middleName: staff.middleName ?? '',
      lastName: staff.lastName ?? '',

      gender: staff.gender ?? '',

      dateOfBirth: this.formatDateForInput(staff.dateOfBirth),

      email: staff.email ?? '',
      phone: staff.phone ?? '',
      alternatePhone: staff.alternatePhone ?? '',

      designation: staff.designation ?? '',
      departmentId: staff.departmentId ?? null,

      staffType: staff.staffType ?? 'TEACHING',
      employmentType: staff.employmentType ?? 'FULL_TIME',

      joiningDate: this.formatDateForInput(staff.joiningDate),

      qualification: staff.qualification ?? '',
      experienceYears: staff.experienceYears ?? null,

      address: staff.address ?? '',
      city: staff.city ?? '',
      state: staff.state ?? '',
      country: staff.country ?? '',
      postalCode: staff.postalCode ?? '',

      emergencyContactName: staff.emergencyContactName ?? '',
      emergencyContactPhone: staff.emergencyContactPhone ?? '',
      emergencyContactRelation: staff.emergencyContactRelation ?? '',

      status: staff.status ?? 'ACTIVE'
    });

    this.existingPhotoUrl = staff.profilePhotoUrl ?? null;

    console.log(
      'FORM VALUE AFTER PATCH:',
      this.staffForm.getRawValue()
    );
  }

  /**
   * Convert backend date to HTML input date format.
   *
   * Backend:
   * 2000-02-09
   *
   * HTML:
   * 2000-02-09
   */
  private formatDateForInput(
    date: string | null | undefined
  ): string {
    if (!date) {
      return '';
    }

    return date.substring(0, 10);
  }

  onPhotoSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    this.photoError = '';

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/jpg',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      this.photoError =
        'Only JPG, JPEG, PNG and WEBP images are allowed.';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      this.photoError =
        'Photo size must not exceed 2 MB.';
      return;
    }

    this.selectedPhoto = file;

    this.photoPreviewUrl =
      URL.createObjectURL(file);
  }

  removePhoto(): void {
    this.selectedPhoto = null;
    this.photoPreviewUrl = null;
    this.photoError = '';
  }

  onSubmit(): void {

    if (this.staffForm.invalid) {
      this.staffForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const formValue = this.staffForm.getRawValue();

    const request: StaffCreateRequest = {

      staffCode: formValue.staffCode ?? '',
      employeeCode: formValue.employeeCode ?? '',

      firstName: formValue.firstName ?? '',
      middleName: formValue.middleName ?? '',
      lastName: formValue.lastName ?? '',

      gender: formValue.gender ?? '',
      dateOfBirth: formValue.dateOfBirth ?? '',

      email: formValue.email ?? '',
      phone: formValue.phone ?? '',
      alternatePhone: formValue.alternatePhone ?? '',

      designation: formValue.designation ?? '',

      departmentId:
        formValue.departmentId
          ? Number(formValue.departmentId)
          : undefined,

      staffType: formValue.staffType as StaffType,
      employmentType: formValue.employmentType as EmploymentType,

      joiningDate: formValue.joiningDate ?? '',

      qualification: formValue.qualification ?? '',

      experienceYears:
        formValue.experienceYears != null
          ? Number(formValue.experienceYears)
          : undefined,

      address: formValue.address ?? '',
      city: formValue.city ?? '',
      state: formValue.state ?? '',
      country: formValue.country ?? '',
      postalCode: formValue.postalCode ?? '',

      emergencyContactName:
        formValue.emergencyContactName ?? '',

      emergencyContactPhone:
        formValue.emergencyContactPhone ?? '',

      emergencyContactRelation:
        formValue.emergencyContactRelation ?? ''
    };

    const formData = this.buildFormData(request);

    if (this.isEditMode && this.staffId !== null) {

      this.staffService
        .updateStaff(this.staffId, formData)
        .subscribe({
          next: () => {
            this.saving = false;
            this.router.navigate(['/staff/directory']);
          },

          error: (error) => {
            console.error('Update staff failed:', error);

            this.saving = false;

            this.errorMessage =
              error?.error?.message ||
              'Unable to update staff.';
          }
        });

    } else {

      this.staffService
        .createStaff(formData)
        .subscribe({
          next: () => {
            this.saving = false;
            this.router.navigate(['/staff/directory']);
          },

          error: (error) => {
            console.error('Create staff failed:', error);

            this.saving = false;

            this.errorMessage =
              error?.error?.message ||
              'Unable to create staff.';
          }
        });
    }
  }

  private buildFormData(request: StaffCreateRequest): FormData {

    const formData = new FormData();

    const jsonBlob = new Blob(
      [JSON.stringify(request)],
      { type: 'application/json' }
    );

    formData.append('data', jsonBlob);

    if (this.selectedPhoto) {
      formData.append(
        'photo',
        this.selectedPhoto,
        this.selectedPhoto.name
      );
    }

    return formData;
  }

  goBack(): void {
    this.router.navigate(['/staff/directory']);
  }

  isInvalid(controlName: string): boolean {
    const control = this.staffForm?.get(controlName);

    return !!(
      control &&
      control.invalid &&
      (control.dirty || control.touched)
    );
  }

  cancel(): void {
    this.router.navigate(['/staff/directory']);
  }

  get submitButtonText(): string {
    return this.isEditMode
      ? 'Update Staff'
      : 'Create Staff';
  }
  get pageTitle(): string {
    return this.isEditMode ? 'Edit Staff' : 'Create Staff';
  }
}
