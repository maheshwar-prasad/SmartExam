import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {
  ActivatedRoute,
  Router
} from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../../../core/auth/auth';

import {
  SyllabusService
} from '../../services/syllabus.service';

import {
  Syllabus
} from '../../models/syllabus.model';

import {
  Curriculum
} from '../../../curriculum/models/curriculum.model';

import {
  CurriculumService
} from '../../../curriculum/services/curriculum.service';

import {
  ClassSubject
} from '../../../class-subject/models/class-subject.model';

import {
  ClassSubjectService
} from '../../../class-subject/services/class-subject.service';


@Component({
  selector: 'app-syllabus-form',
  standalone: true,

  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],

  templateUrl: './syllabus-form.html',
  styleUrl: './syllabus-form.scss'
})
export class SyllabusFormComponent implements OnInit {

  private readonly authService = inject(AuthService);

  private readonly fb =
    inject(FormBuilder);

  private readonly syllabusService =
    inject(SyllabusService);

  private readonly curriculumService =
    inject(CurriculumService);

  private readonly classSubjectService =
    inject(ClassSubjectService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly cdr = inject(ChangeDetectorRef);
  // =========================================================
  // CONSTANTS
  // =========================================================

  organizationId: number | null = null;


  // =========================================================
  // FORM
  // =========================================================

  syllabusForm!: FormGroup;


  // =========================================================
  // DATA
  // =========================================================

  curriculums: Curriculum[] = [];

  classSubjects: ClassSubject[] = [];

  filteredClassSubjects: ClassSubject[] = [];


  // =========================================================
  // STATE
  // =========================================================

  isEditMode = false;

  syllabusId: number | null = null;

  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {
    this.initializeForm();

    const user = this.authService.getUser();
    const organizationId = Number(user?.organizationId);

    if (!user || !Number.isInteger(organizationId) || organizationId <= 0) {
      this.errorMessage =
        'Your organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = organizationId;

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const parsedId = Number(id);
      if (!Number.isInteger(parsedId) || parsedId <= 0) {
        this.errorMessage = 'Invalid syllabus ID.';
        return;
      }
      this.isEditMode = true;
      this.syllabusId = parsedId;
    }

    this.loadMasterData();
  }

  private loadMasterData(): void {
    this.loading = true;
    this.errorMessage = '';

    this.curriculumService
      .getByOrganization(this.organizationId!)
      .subscribe({
        next: (response: Curriculum[]) => {
          this.curriculums = (response ?? [])
            .filter(item =>
              Number(item.organizationId) === this.organizationId
            )
            .sort((a, b) => a.name.localeCompare(b.name));

          this.loadClassSubjects();
        },
        error: error => {
          this.loading = false;
          this.errorMessage =
            error?.error?.message || 'Failed to load curriculums.';
          this.cdr.detectChanges();
        }
      });
  }

  private loadClassSubjects(): void {
    this.classSubjectService
      .getClassSubjects()
      .subscribe({
        next: response => {
          this.classSubjects = (response ?? []).filter(item =>
            Number(item.organizationId) === this.organizationId
          );

          if (this.isEditMode && this.syllabusId) {
            this.loadSyllabus(this.syllabusId);
          } else {
            this.loading = false;
            this.cdr.detectChanges();
          }
        },
        error: error => {
          this.loading = false;
          this.errorMessage =
            error?.error?.message || 'Failed to load class subjects.';
          this.cdr.detectChanges();
        }
      });
  }

  // =========================================================
  // FORM
  // =========================================================

  private initializeForm(): void {

    this.syllabusForm =
      this.fb.group({

        curriculumId: [
          null,
          Validators.required
        ],

        classSubjectId: [
          null,
          Validators.required
        ],

        title: [
          '',
          [
            Validators.required,
            Validators.maxLength(200)
          ]
        ],

        chapterName: [
          '',
          [
            Validators.required,
            Validators.maxLength(200)
          ]
        ],

        topicName: [
          '',
          Validators.maxLength(300)
        ],

        description: [
          '',
          Validators.maxLength(1000)
        ],

        sequenceNo: [
          1,
          [
            Validators.required,
            Validators.min(1)
          ]
        ],

        estimatedHours: [
          null,
          Validators.min(0)
        ],

        active: [
          true
        ]

      });
  }


  // =========================================================
  // LOAD SYLLABUS
  // =========================================================

  private loadSyllabus(id: number): void {

    this.loading = true;

    this.syllabusService
      .getById(id)
      .subscribe({

        next: (response: Syllabus) => {
          this.loading = false;
          this.populateForm(response);
          this.cdr.detectChanges();
        },

        error: (error: any) => {

          this.loading = false;
          this.cdr.detectChanges();
          console.error(
            'Failed to load syllabus:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Failed to load syllabus.';
        }

      });
  }


  // =========================================================
  // POPULATE
  // =========================================================

  private populateForm(item: Syllabus): void {

    this.syllabusForm.patchValue({

      curriculumId:
        item.curriculumId,

      classSubjectId:
        item.classSubjectId,

      title:
        item.title,

      chapterName:
        item.chapterName,

      topicName:
        item.topicName ?? '',

      description:
        item.description ?? '',

      sequenceNo:
        item.sequenceNo,

      estimatedHours:
        item.estimatedHours ?? null,

      active:
        item.active

    });

    this.filterClassSubjects(
      item.curriculumId
    );
  }


  // =========================================================
  // CURRICULUM CHANGE
  // =========================================================

  onCurriculumChange(): void {

    const curriculumId =
      Number(
        this.syllabusForm
          .get('curriculumId')
          ?.value
      );

    this.filterClassSubjects(
      curriculumId
    );

    this.syllabusForm
      .get('classSubjectId')
      ?.setValue(null);
  }


  // =========================================================
  // FILTER CLASS SUBJECTS
  // =========================================================

  private filterClassSubjects(
    curriculumId: number
  ): void {

    if (!curriculumId) {

      this.filteredClassSubjects = [];

      return;
    }

    const curriculum =
      this.curriculums.find(
        item =>
          Number(item.id) ===
          curriculumId
      );

    if (!curriculum) {

      this.filteredClassSubjects = [];

      return;
    }

    this.filteredClassSubjects =
      this.classSubjects.filter(
        item =>
          Number(item.organizationId) === this.organizationId &&
          Number(item.classRoomId) === Number(curriculum.classRoomId) &&
          Number(item.academicSessionId) === Number(curriculum.academicSessionId)
      );
  }


  // =========================================================
  // SAVE
  // =========================================================

  save(): void {

    this.errorMessage = '';

    this.successMessage = '';

    if (this.syllabusForm.invalid) {

      this.syllabusForm.markAllAsTouched();

      return;
    }

    if (this.organizationId == null) {
      this.errorMessage =
        'Your organization information is missing. Please log in again.';
      return;
    }

    const formValue =
      this.syllabusForm.value;

    const selectedClassSubject = this.filteredClassSubjects.find(
      item => Number(item.id) === Number(formValue.classSubjectId)
    );

    if (!selectedClassSubject) {
      this.errorMessage =
        'Please select a class subject belonging to the selected curriculum.';
      this.syllabusForm.get('classSubjectId')?.setValue(null);
      return;
    }

    const organizationId = this.organizationId;
    this.saving = true;

    const request = {

      organizationId,

      curriculumId:
        Number(formValue.curriculumId),

      classSubjectId:
        Number(formValue.classSubjectId),

      title:
        formValue.title?.trim(),

      chapterName:
        formValue.chapterName?.trim(),

      topicName:
        formValue.topicName?.trim() || undefined,

      description:
        formValue.description?.trim() || undefined,

      sequenceNo:
        Number(formValue.sequenceNo),

      estimatedHours:
        formValue.estimatedHours !== null &&
        formValue.estimatedHours !== ''
          ? Number(formValue.estimatedHours)
          : undefined,

      active:
        formValue.active === true

    };


    if (this.isEditMode && this.syllabusId) {

      this.syllabusService
        .update(
          this.syllabusId,
          request
        )
        .subscribe({

          next: () => {

            this.saving = false;

            this.successMessage =
              'Syllabus updated successfully.';

            setTimeout(() => {

              this.router.navigate([
                '/academics/syllabus'
              ]);

            }, 800);
          },

          error: (error: any) => {

            this.saving = false;

            console.error(
              'Failed to update syllabus:',
              error
            );

            this.errorMessage =
              error?.error?.message ||
              'Failed to update syllabus.';
          }

        });

    } else {

      this.syllabusService
        .create(request)
        .subscribe({

          next: () => {

            this.saving = false;

            this.successMessage =
              'Syllabus created successfully.';

            setTimeout(() => {

              this.router.navigate([
                '/academics/syllabus'
              ]);

            }, 800);
          },

          error: (error: any) => {

            this.saving = false;

            console.error(
              'Failed to create syllabus:',
              error
            );

            this.errorMessage =
              error?.error?.message ||
              'Failed to create syllabus.';
          }

        });
    }
  }


  // =========================================================
  // CANCEL
  // =========================================================

  cancel(): void {

    this.router.navigate([
      '/academics/syllabus'
    ]);
  }


  // =========================================================
  // VALIDATION
  // =========================================================

  isInvalid(
    controlName: string
  ): boolean {

    const control =
      this.syllabusForm.get(
        controlName
      );

    return !!(
      control &&
      control.invalid &&
      (control.touched || control.dirty)
    );
  }


  // =========================================================
  // GETTERS
  // =========================================================

  get pageTitle(): string {

    return this.isEditMode
      ? 'Edit Syllabus'
      : 'Add Syllabus';
  }

  get submitLabel(): string {

    return this.isEditMode
      ? 'Update Syllabus'
      : 'Create Syllabus';
  }
}
