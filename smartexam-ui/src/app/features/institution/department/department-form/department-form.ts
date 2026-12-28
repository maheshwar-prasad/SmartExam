import {
  Component,
  ChangeDetectorRef,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  AbstractControl,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  Department,
  DepartmentRequest
} from '../department.model';

import {
  DepartmentService
} from '../department.service';

import {
  Campus
} from '../../campus/campus.model';

import {
  CampusService
} from '../../campus/campus.service';

@Component({
  selector: 'app-department-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './department-form.html',
  styleUrl: './department-form.scss'
})
export class DepartmentFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);

  private readonly router = inject(Router);

  private readonly route = inject(ActivatedRoute);

  private readonly departmentService =
    inject(DepartmentService);

  private readonly campusService =
    inject(CampusService);

  private readonly cdr =
    inject(ChangeDetectorRef);

  departmentForm!: FormGroup;

  campuses: Campus[] = [];

  departmentId: number | null = null;

  isEditMode = false;
  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.initializeForm();
    this.loadCampuses();

    const id = this.route.snapshot.paramMap.get('id');
    console.log('Route ID:', id);
    if (id) {
      this.departmentId = Number(id);
      this.isEditMode = true;
      this.loadDepartment(this.departmentId);
    }
  }

  initializeForm(): void {
    this.departmentForm = this.fb.group({
      organizationId: [
        2,
        [
          Validators.required,
          Validators.min(1)
        ]
      ],

      campusId: [
        null
      ],

      name: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(150)
        ]
      ],

      code: [
        {
          value: '',
          disabled: true
        },
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(50)
        ]
      ],

      description: [
        '',
        [
          Validators.maxLength(500)
        ]
      ]
    });

    this.departmentForm
      .get('name')
      ?.valueChanges
      .subscribe((name: string) => {
        const generatedCode =
          this.generateDepartmentCode(name);

        this.departmentForm
          .get('code')
          ?.setValue(
            generatedCode,
            {
              emitEvent: false
            }
          );
      });
  }

  loadCampuses(): void {
    this.campusService.getCampuses()
      .subscribe({
        next: (response: Campus[]) => {
          this.campuses = response ?? [];
        },
        error: (error) => {
          console.error(
            'Failed to load campuses',
            error
          );
        }
      });
  }

  loadDepartment(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    console.log('Loading department ID:', id);

    this.departmentService
      .getDepartmentById(id)
      .subscribe({
        next: (response: any) => {
          console.log(
            'Department API response:',
            response
          );

          const department =
            response?.data ?? response;

          this.departmentForm.patchValue({
            organizationId:
              department.organizationId,

            campusId:
              department.campusId ?? null,

            name:
              department.name ?? '',

            code:
              department.code ?? '',

            description:
              department.description ?? ''
          });

          console.log(
            'Department form value:',
            this.departmentForm.getRawValue()
          );

          this.loading = false;

          // Force UI refresh
          this.cdr.detectChanges();

          console.log(
            'Department loading completed'
          );
        },

        error: (error) => {
          console.error(
            'Failed to load department:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to load department details.';

          this.loading = false;

          // Force UI refresh after error
          this.cdr.detectChanges();
        }
      });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field =
      this.departmentForm.get(fieldName);

    return !!(
      field &&
      field.invalid &&
      (field.dirty || field.touched)
    );
  }

  getFieldError(fieldName: string): string {
    const field =
      this.departmentForm.get(fieldName);

    if (!field || !field.errors) {
      return '';
    }

    if (field.errors['required']) {
      return 'This field is required.';
    }

    if (field.errors['minlength']) {
      return `Minimum ${field.errors['minlength'].requiredLength} characters required.`;
    }

    if (field.errors['maxlength']) {
      return `Maximum ${field.errors['maxlength'].requiredLength} characters allowed.`;
    }

    if (field.errors['min']) {
      return 'Please enter a valid value.';
    }

    return 'Invalid value.';
  }

  saveDepartment(): void {
    if (this.departmentForm.invalid) {
      this.departmentForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formValue =
      this.departmentForm.getRawValue();

    const generatedCode =
      this.generateDepartmentCode(formValue.name);

    const request: DepartmentRequest = {
      organizationId: Number(
        formValue.organizationId
      ),

      campusId: formValue.campusId
        ? Number(formValue.campusId)
        : undefined,

      name: formValue.name.trim(),

      code: generatedCode,

      description:
        formValue.description?.trim() || undefined
    };

    const request$ =
      this.isEditMode &&
      this.departmentId !== null

        ? this.departmentService.updateDepartment(
            this.departmentId,
            request
          )

        : this.departmentService.createDepartment(
            request
          );

    request$.subscribe({
      next: () => {

        this.saving = false;

        this.successMessage =
          this.isEditMode
            ? 'Department updated successfully.'
            : 'Department created successfully.';

        setTimeout(() => {
          this.goBack();
        }, 700);
      },

      error: (error) => {
        console.error(
          'Failed to save department',
          error
        );

        this.errorMessage =
          error?.error?.message ||
          'Unable to save department. Please try again.';

        this.saving = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate([
      '/institution/departments'
    ]);
  }

  get pageTitle(): string {
    return this.isEditMode
      ? 'Edit Department'
      : 'Add Department';
  }

  get pageDescription(): string {
    return this.isEditMode
      ? 'Update department information.'
      : 'Create a new department for your organization.';
  }

  generateDepartmentCode(name: string | null | undefined): string {
    if (!name) {
      return '';
    }

    const words = name
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean);

    if (words.length === 0) {
      return '';
    }

    // Example:
    // Computer Science and Engineering -> CSE
    // Information Technology -> IT
    // Mechanical Engineering -> ME
    if (words.length > 1) {
      return words
        .map(word => word.charAt(0))
        .join('')
        .substring(0, 10);
    }

    // Example:
    // Management -> MAN
    // Physics -> PHY
    // Mathematics -> MAT
    return words[0].substring(0, 3);
  }

}
