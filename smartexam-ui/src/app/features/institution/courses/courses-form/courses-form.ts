import { CommonModule } from '@angular/common';
import { Component, OnInit, inject ,ChangeDetectorRef} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { CourseService } from '../services/course.service';
import {
  CreateCourseRequest,
  UpdateCourseRequest
} from '../models/course.model';

@Component({
  selector: 'app-course-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './courses-form.html',
  styleUrl: './courses-form.scss'
})
export class CourseFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly courseService = inject(CourseService);
  private readonly cdr = inject(ChangeDetectorRef);
  isEditMode = false;
  courseId: number | null = null;
  readonly campusId = 1;
  loading = false;
  saving = false;
  errorMessage = '';

  readonly organizationId = 1;

  courseTypes = [
    'CORE',
    'ELECTIVE',
    'PRACTICAL',
    'LAB',
    'PROJECT',
    'OTHER'
  ];

  form = this.fb.nonNullable.group({
    organizationId: [
      this.organizationId,
      Validators.required
    ],
   campusId: [
      this.campusId,
      [
        Validators.required,
        Validators.min(1)
      ]
    ],
    departmentId: [
      0,
      [
        Validators.required,
        Validators.min(1)
      ]
    ],

    programId: [
      0,
      [
        Validators.required,
        Validators.min(1)
      ]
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
      '',
      [
        Validators.required,
        Validators.maxLength(50)
      ]
    ],

    credits: [
      1,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(20)
      ]
    ],
   semester: [
      1,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(20)
      ]
    ],
    courseType: [
      'CORE',
      Validators.required
    ],

    description: [
      '',
      Validators.maxLength(1000)
    ],

    active: [true]
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    if (idParam) {
      this.isEditMode = true;
      this.courseId = Number(idParam);

      if (Number.isNaN(this.courseId)) {
        this.errorMessage = 'Invalid course ID.';
        return;
      }

      this.loadCourse(this.courseId);
    }
  }

  private loadCourse(id: number): void {
    this.loading = true;

    this.courseService
      .getCourseById(id, this.organizationId)
      .subscribe({
        next: (course) => {
          this.form.patchValue({
            organizationId: course.organizationId,
            campusId: course.campusId,
            departmentId: course.departmentId,
            programId: course.programId,
            name: course.name,
            code: course.code,
            credits: course.credits,
            courseType: course.courseType,
            description: course.description ?? '',
            active: course.active
          });

          this.loading = false;
           this.cdr.detectChanges();
        },

        error: (error) => {
          console.error('Error loading course:', error);

          this.loading = false;
           this.cdr.detectChanges();
          this.errorMessage =
            error?.error?.message ||
            'Unable to load course.';
        }
      });
  }

  saveCourse(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const formValue = this.form.getRawValue();

    const request: CreateCourseRequest | UpdateCourseRequest = {
      organizationId: formValue.organizationId,
      campusId: formValue.campusId,
      departmentId: formValue.departmentId,
      programId: formValue.programId,

      name: formValue.name.trim(),
      code: formValue.code.trim().toUpperCase(),
      description: formValue.description.trim(),

      credits: Number(formValue.credits),
      semester: Number(formValue.semester),

      courseType: formValue.courseType.toUpperCase(),
      active: formValue.active
    };

    if (this.isEditMode && this.courseId !== null) {
      this.courseService
        .updateCourse( this.courseId, this.organizationId,request )
        .subscribe({
          next: () => {
            this.router.navigate([
              '/institution/courses'
            ]);
          },

          error: (error) => {
            console.error('Error updating course:', error);

            this.saving = false;
            this.errorMessage =
              error?.error?.message ||
              'Unable to update course.';
          }
        });

      return;
    }

    this.courseService
      .createCourse(request)
      .subscribe({
        next: () => {
          this.router.navigate([
            '/institution/courses'
          ]);
        },

        error: (error) => {
          console.error('Error creating course:', error);

          this.saving = false;
          this.errorMessage =
            error?.error?.message ||
            'Unable to create course.';
        }
      });
  }

  cancel(): void {
    this.router.navigate([
      '/institution/courses'
    ]);
  }

  isInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);

    return !!control &&
      control.invalid &&
      (control.touched || control.dirty);
  }
}
