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
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  MatIconModule
} from '@angular/material/icon';

import {
  Curriculum,
  CurriculumSubject
} from '../../models/curriculum.model';

import {
  CurriculumService
} from '../../services/curriculum.service';


@Component({
  selector: 'app-curriculum-view',

  standalone: true,

  imports: [
    CommonModule,
    MatIconModule
  ],

  templateUrl:
    './curriculum-view.html',

  styleUrl:
    './curriculum-view.scss'
})
export class CurriculumViewComponent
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

  private readonly cdr = inject(ChangeDetectorRef);


  // =========================================================
  // DATA
  // =========================================================

  curriculum:
    Curriculum | null = null;

  subjects:
    CurriculumSubject[] = [];


  // =========================================================
  // STATE
  // =========================================================

  curriculumId:
    number | null = null;

  loading = false;

  subjectsLoading = false;

  errorMessage = '';

  subjectsErrorMessage = '';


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

    this.errorMessage = '';

    this.curriculumService
      .getById(this.curriculumId)
      .subscribe({

        next: (response) => {

          this.curriculum =
            response;

          this.loading = false;
          this.cdr.detectChanges();
          this.loadSubjects();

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
  // LOAD SUBJECTS
  // =========================================================

  private loadSubjects(): void {

    if (!this.curriculumId) {
      return;
    }

    this.subjectsLoading = true;

    this.subjectsErrorMessage = '';

    this.curriculumService
      .getSubjects(this.curriculumId)
      .subscribe({

        next: (response) => {

          this.subjects =
            response ?? [];

          this.subjectsLoading = false;
          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error(
            'Failed to load curriculum subjects',
            error
          );

          this.subjects = [];

          this.subjectsErrorMessage =
            'Unable to load curriculum subjects.';

          this.subjectsLoading = false;
          this.cdr.detectChanges();

        }

      });

  }


  // =========================================================
  // EDIT
  // =========================================================

  editCurriculum(): void {

    if (!this.curriculumId) {
      return;
    }

    this.router.navigate([
      '/academics/curriculums/edit',
      this.curriculumId
    ]);

  }


  // =========================================================
  // BACK
  // =========================================================

  goBack(): void {

    this.router.navigate([
      '/academics/curriculums'
    ]);

  }


  // =========================================================
  // ADD SUBJECT
  // =========================================================

  addSubject(): void {

    if (!this.curriculumId) {
      return;
    }

    this.router.navigate([
      '/academics/curriculums',
      this.curriculumId,
      'subjects',
      'create'
    ]);

  }


  // =========================================================
  // SUBJECT STATUS
  // =========================================================

  toggleSubjectStatus(
    subject: CurriculumSubject
  ): void {

    if (!subject.id) {
      return;
    }

    const request$ =
      subject.active
        ? this.curriculumService
            .deactivateSubject(subject.id)
        : this.curriculumService
            .activateSubject(subject.id);

    request$.subscribe({

      next: () => {

        subject.active =
          !subject.active;

      },

      error: (error) => {

        console.error(
          'Failed to update subject status',
          error
        );

      }

    });

  }


  // =========================================================
  // DELETE SUBJECT
  // =========================================================

  deleteSubject(
    subject: CurriculumSubject
  ): void {

    const confirmed =
      window.confirm(
        `Are you sure you want to remove "${subject.subjectName || 'this subject'}" from the curriculum?`
      );

    if (!confirmed) {
      return;
    }

    this.curriculumService
      .deleteSubject(subject.id)
      .subscribe({

        next: () => {

          this.subjects =
            this.subjects.filter(
              item =>
                item.id !== subject.id
            );

        },

        error: (error) => {

          console.error(
            'Failed to delete curriculum subject',
            error
          );

        }

      });

  }

}
