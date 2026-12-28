import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  FormsModule
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  MatIconModule
} from '@angular/material/icon';

import {
  Curriculum,
  CurriculumSubjectRequest
} from '../../models/curriculum.model';

import {
  CurriculumService
} from '../../services/curriculum.service';

import {
  ClassSubject
} from '../../../class-subject/models/class-subject.model';

import {
  ClassSubjectService
} from '../../../class-subject/services/class-subject.service';


@Component({
  selector: 'app-curriculum-subject-form',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],

  templateUrl:
    './curriculum-subject-form.html',

  styleUrl:
    './curriculum-subject-form.scss'
})
export class CurriculumSubjectFormComponent
  implements OnInit {


  // =========================================================
  // SERVICES
  // =========================================================

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly curriculumService =
    inject(CurriculumService);

  private readonly classSubjectService =
    inject(ClassSubjectService);

  private readonly cdr = inject(ChangeDetectorRef);


  // =========================================================
  // STATE
  // =========================================================

  curriculumId:
    number | null = null;

  curriculum:
    Curriculum | null = null;

  classSubjects:
    ClassSubject[] = [];

  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';


  // =========================================================
  // FORM
  // =========================================================

  form: CurriculumSubjectRequest = {

    classSubjectId: 0,

    sequenceNo: 1,

    theoryMarks: 100,

    practicalMarks: 0,

    passingMarks: 33,

    active: true

  };


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    const id =
      this.route.snapshot.paramMap.get('id');

    if (!id) {

      this.errorMessage =
        'Curriculum ID is required.';

      return;
    }

    const parsedId =
      Number(id);

    if (
      !Number.isFinite(parsedId) ||
      parsedId <= 0
    ) {

      this.errorMessage =
        'Invalid curriculum ID.';

      return;
    }

    this.curriculumId =
      parsedId;

    this.loadCurriculum();

  }


  // =========================================================
  // LOAD CURRICULUM
  // =========================================================

  private loadCurriculum(): void {

    if (!this.curriculumId) {
      return;
    }

    this.loading = true;

    this.curriculumService
      .getById(this.curriculumId)
      .subscribe({

        next: (response) => {

          this.curriculum =
            response;

          this.loading = false;
          this.cdr.detectChanges();
          this.loadClassSubjects();

        },

        error: (error) => {

          console.error(
            'Failed to load curriculum',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to load curriculum.';

          this.loading = false;
          this.cdr.detectChanges();
        }

      });

  }


  // =========================================================
  // LOAD CLASS SUBJECTS
  // =========================================================

  private loadClassSubjects(): void {
this.cdr.detectChanges();
    if (!this.curriculum) {
      return;
    }

    this.classSubjectService
      .getClassSubjects()
      .subscribe({

        next: (response) => {

          this.classSubjects =
            (response ?? [])
              .filter(classSubject =>
                Number(classSubject.classRoomId) ===
                  Number(this.curriculum?.classRoomId) &&
                classSubject.active === true
              );
          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load class subjects',
            error
          );

          this.classSubjects = [];

          this.errorMessage =
            error?.error?.message ||
            'Unable to load class subjects.';

        }

      });

  }


  // =========================================================
  // SAVE
  // =========================================================

  save(): void {

    this.errorMessage = '';

    this.successMessage = '';


    if (!this.curriculumId) {

      this.errorMessage =
        'Curriculum ID is missing.';

      return;
    }


    if (
      !this.form.classSubjectId ||
      this.form.classSubjectId <= 0
    ) {

      this.errorMessage =
        'Please select a subject.';

      return;
    }


    if (
      !this.form.sequenceNo ||
      this.form.sequenceNo <= 0
    ) {

      this.errorMessage =
        'Sequence number must be greater than zero.';

      return;
    }


    if (
      this.form.theoryMarks != null &&
      this.form.theoryMarks < 0
    ) {

      this.errorMessage =
        'Theory marks cannot be negative.';

      return;
    }


    if (
      this.form.practicalMarks != null &&
      this.form.practicalMarks < 0
    ) {

      this.errorMessage =
        'Practical marks cannot be negative.';

      return;
    }


    if (
      this.form.passingMarks != null &&
      this.form.passingMarks < 0
    ) {

      this.errorMessage =
        'Passing marks cannot be negative.';

      return;
    }


    this.saving = true;


    this.curriculumService
      .addSubject(
        this.curriculumId,
        this.form
      )
      .subscribe({

        next: () => {

          this.saving = false;

          this.successMessage =
            'Subject added successfully.';

          setTimeout(() => {

            this.router.navigate([
              '/academics/curriculums/view',
              this.curriculumId
            ]);

          }, 500);

        },

        error: (error) => {

          console.error(
            'Failed to add curriculum subject',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to add subject to curriculum.';

          this.saving = false;

        }

      });

  }


  // =========================================================
  // CANCEL
  // =========================================================

  cancel(): void {

    if (!this.curriculumId) {

      this.router.navigate([
        '/academics/curriculums'
      ]);

      return;
    }

    this.router.navigate([
      '/academics/curriculums/view',
      this.curriculumId
    ]);

  }

}
