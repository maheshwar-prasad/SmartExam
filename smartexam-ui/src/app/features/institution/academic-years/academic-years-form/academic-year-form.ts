import {
  CommonModule
} from '@angular/common';

import {
  Component,
  OnInit,
  inject,ChangeDetectorRef
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  finalize
} from 'rxjs';

import {
  AcademicYearService
} from '../services/academic-year.service';

import {
  CreateAcademicYearRequest,
  UpdateAcademicYearRequest
} from '../models/academic-year.model';

@Component({
  selector: 'app-academic-year-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './academic-year-form.html',
  styleUrl: './academic-year-form.scss'
})
export class AcademicYearFormComponent
  implements OnInit {

  private readonly fb = inject(FormBuilder);

  private readonly academicYearService =
    inject(AcademicYearService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly organizationId = 1;

  academicYearId: number | null = null;

  isEditMode = false;
  loading = false;
  saving = false;

  errorMessage = '';

  academicYearForm = this.fb.nonNullable.group({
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

    startDate: [
      '',
      Validators.required
    ],

    endDate: [
      '',
      Validators.required
    ],

    active: [
      true
    ],

    currentYear: [
      false
    ]
  });

  ngOnInit(): void {
    const idParam =
      this.route.snapshot.paramMap.get('id');

    if (idParam) {
      this.academicYearId =
        Number(idParam);

      this.isEditMode = true;

      this.loadAcademicYear();
    }
  }

  get formControls() {
    return this.academicYearForm.controls;
  }

  loadAcademicYear(): void {
    if (!this.academicYearId) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.academicYearService
      .getAcademicYearById(
        this.academicYearId,
        this.organizationId
      )
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (academicYear) => {
          this.academicYearForm.patchValue({
            name: academicYear.name,
            code: academicYear.code,
            startDate: academicYear.startDate,
            endDate: academicYear.endDate,
            active: academicYear.active,
            currentYear: academicYear.currentYear
          });
        },

        error: (error) => {
          console.error(
            'Error loading academic year:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to load academic year.';
        }
      });
  }

  saveAcademicYear(): void {
    if (this.academicYearForm.invalid) {
      this.academicYearForm.markAllAsTouched();
      return;
    }

    const formValue =
      this.academicYearForm.getRawValue();

    if (
      formValue.endDate <=
      formValue.startDate
    ) {
      this.errorMessage =
        'End date must be after start date.';

      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const request:
      CreateAcademicYearRequest |
      UpdateAcademicYearRequest = {

      organizationId: this.organizationId,

      name: formValue.name.trim(),
      code: formValue.code.trim(),

      startDate: formValue.startDate,
      endDate: formValue.endDate,

      active: formValue.active,
      currentYear: formValue.currentYear
    };

    if (
      this.isEditMode &&
      this.academicYearId
    ) {
      this.updateAcademicYear(
        this.academicYearId,
        request as UpdateAcademicYearRequest
      );
    } else {
      this.createAcademicYear(
        request as CreateAcademicYearRequest
      );
    }
  }

  private createAcademicYear(
    request: CreateAcademicYearRequest
  ): void {

    this.academicYearService
      .createAcademicYear(request)
      .pipe(
        finalize(() => {
          this.saving = false;
        })
      )
      .subscribe({
        next: () => {
          this.router.navigate([
            '/institution/academic-years'
          ]);
        },

        error: (error) => {
          console.error(
            'Error creating academic year:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to create academic year.';
        }
      });
  }

  private updateAcademicYear(
    id: number,
    request: UpdateAcademicYearRequest
  ): void {

    this.academicYearService
      .updateAcademicYear(
        id,
        this.organizationId,
        request
      )
      .pipe(
        finalize(() => {
          this.saving = false;
           this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.router.navigate([
            '/institution/academic-years'
          ]);
        },

        error: (error) => {
          this.cdr.detectChanges();
          console.error(
            'Error updating academic year:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to update academic year.';
        }
      });
  }

  cancel(): void {
    this.router.navigate([
      '/institution/academic-years'
    ]);
  }
}
