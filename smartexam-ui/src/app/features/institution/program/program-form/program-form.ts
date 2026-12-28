import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';
import { finalize } from 'rxjs';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { CommonModule } from '@angular/common';

import { ProgramService } from '../services/program.service';

import {
  CreateProgramRequest,
  DurationUnit,
  ProgramType,
  Program,
  UpdateProgramRequest
} from '../models/program.model';

@Component({
  selector: 'app-program-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './program-form.html',
  styleUrl: './program-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProgramFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly programService = inject(ProgramService);
  private readonly cdr = inject(ChangeDetectorRef);

  isEditMode = false;
  programId: number | null = null;

  loading = false;
  saving = false;
  errorMessage = '';

  readonly programTypes: {
    label: string;
    value: ProgramType;
  }[] = [
    {
      label: 'Undergraduate',
      value: 'UNDERGRADUATE'
    },
    {
      label: 'Postgraduate',
      value: 'POSTGRADUATE'
    },
    {
      label: 'Diploma',
      value: 'DIPLOMA'
    },
    {
      label: 'Certificate',
      value: 'CERTIFICATE'
    },
    {
      label: 'PhD',
      value: 'PHD'
    },
    {
      label: 'Other',
      value: 'OTHER'
    }
  ];

  readonly durationUnits: {
    label: string;
    value: DurationUnit;
  }[] = [
    {
      label: 'Months',
      value: 'MONTHS'
    },
    {
      label: 'Years',
      value: 'YEARS'
    },
    {
      label: 'Semesters',
      value: 'SEMESTERS'
    }
  ];

  readonly programForm = this.fb.nonNullable.group({
    name: this.fb.nonNullable.control(
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(150)
      ]
    ),

    code: this.fb.nonNullable.control(
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50)
      ]
    ),

    programType: this.fb.nonNullable.control<ProgramType>(
      'UNDERGRADUATE',
      Validators.required
    ),

    duration: this.fb.nonNullable.control(
      4,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(100)
      ]
    ),

    durationUnit: this.fb.nonNullable.control<DurationUnit>(
      'YEARS',
      Validators.required
    ),

    departmentId: this.fb.control<number | null>(
      null,
      Validators.required
    ),

    description: this.fb.nonNullable.control(
      '',
      Validators.maxLength(1000)
    ),

    active: this.fb.nonNullable.control(true)
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      return;
    }

    const parsedId = Number(id);

    if (Number.isNaN(parsedId) || parsedId <= 0) {
      this.errorMessage = 'Invalid program ID.';
      return;
    }

    this.isEditMode = true;
    this.programId = parsedId;

    this.loadProgram(parsedId);
  }

  private getOrganizationId(): number {
    return Number(
      localStorage.getItem('organizationId') ?? 1
    );
  }

  private loadProgram(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.programService
      .getProgramById(
        id,
        this.getOrganizationId()
      )
      .subscribe({
        next: program => {
            console.log('Program API response:', program);
            console.log('Program type:', program.programType);
          this.programForm.patchValue({
            name: program.name,
            code: program.code,
            programType: program.programType,
            duration: program.duration,
            durationUnit: program.durationUnit,
            departmentId: program.departmentId ?? null,
            description: program.description ?? '',
            active: program.active
          });

          this.loading = false;
          this.cdr.markForCheck();
        },

        error: error => {
          console.error(
            'Failed to load program',
            error
          );

          this.errorMessage =
            'Unable to load program details.';

          this.loading = false;
          this.cdr.markForCheck();
        }
      });
  }

  hasError(
    controlName: string,
    errorName: string
  ): boolean {
    const control =
      this.programForm.get(controlName);

    return !!(
      control &&
      control.hasError(errorName) &&
      (control.touched || control.dirty)
    );
  }

  saveProgram(): void {
    if (this.programForm.invalid) {
      this.programForm.markAllAsTouched();
      return;
    }

    const formValue =
      this.programForm.getRawValue();

    const departmentId =
      this.getValidDepartmentId();

    if (departmentId === null) {
      this.errorMessage =
        'Please select a valid department.';

      this.programForm
        .get('departmentId')
        ?.markAsTouched();

      return;
    }

    this.saving = true;
    this.errorMessage = '';

    if (
      this.isEditMode &&
      this.programId !== null
    ) {
      this.updateProgram(
        this.programId,
        formValue,
        departmentId
      );

      return;
    }

    this.createProgram(
      formValue,
      departmentId
    );
  }

  private createProgram(
    formValue: ReturnType<
      typeof this.programForm.getRawValue
    >,
    departmentId: number
  ): void {
    const createRequest: CreateProgramRequest = {
      organizationId: this.getOrganizationId(),
      departmentId,
      name: formValue.name.trim(),
      code: formValue.code.trim(),
      programType: formValue.programType,
      duration: Number(formValue.duration),
      durationUnit: formValue.durationUnit,
      description:
        formValue.description.trim() || undefined,
      active: formValue.active
    };

    this.programService
      .createProgram(createRequest)
      .subscribe({
        next: () => {
          this.saving = false;
          this.goBack();
        },

        error: error => {
          console.error(
            'Failed to create program',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to create program. Please try again.';

          this.saving = false;
        }
      });
  }

  private updateProgram(
    id: number,
    formValue: ReturnType<
      typeof this.programForm.getRawValue
    >,
    departmentId: number
  ): void {
    const updateRequest: UpdateProgramRequest = {
      organizationId: this.getOrganizationId(),
      departmentId,
      name: formValue.name.trim(),
      code: formValue.code.trim(),
      programType: formValue.programType,
      duration: Number(formValue.duration),
      durationUnit: formValue.durationUnit,
      description:
        formValue.description.trim() || undefined,
      active: formValue.active
    };

    this.programService
      .updateProgram(
        id,
//         this.getOrganizationId(),
        updateRequest
      )
      .subscribe({
        next: () => {
          this.saving = false;
          this.goBack();
        },

        error: error => {
          console.error(
            'Failed to update program',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to update program. Please try again.';

          this.saving = false;
        }
      });
  }

  private getValidDepartmentId(): number | null {
    const departmentId =
      this.programForm.controls.departmentId.value;

    if (
      departmentId === null ||
      departmentId === undefined ||
      departmentId <= 0
    ) {
      return null;
    }

    return Number(departmentId);
  }

  goBack(): void {
    this.router.navigate([
      '/institution/programs'
    ]);
  }
}
