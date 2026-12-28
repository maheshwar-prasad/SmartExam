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
  SubjectService
} from '../../services/subject.service';

import {
  Subject
} from '../../models/subject.model';

import { AuthService } from '../../../../../core/auth/auth';


@Component({
  selector: 'app-subject-view',

  standalone: true,

  imports: [
    CommonModule,
    MatIconModule
  ],

  templateUrl: './subject-view.html',

  styleUrl: './subject-view.scss'
})
export class SubjectViewComponent
  implements OnInit {

  // =========================================================
  // DEPENDENCIES
  // =========================================================

  private readonly subjectService =
    inject(SubjectService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);

  private readonly authService =
    inject(AuthService);


  // =========================================================
  // DATA
  // =========================================================

  subject: Subject | null = null;

  private organizationId: number | null = null;


  // =========================================================
  // STATE
  // =========================================================

  loading = false;

  errorMessage = '';


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    const id =
      this.route.snapshot.paramMap.get('id');

    if (!id) {

      this.errorMessage =
        'Subject ID is missing.';

      return;
    }

    const subjectId =
      Number(id);

    if (
      Number.isNaN(subjectId) ||
      subjectId <= 0
    ) {

      this.errorMessage =
        'Invalid subject ID.';

      return;
    }

    const organizationId = Number(
      this.authService.getUser()?.organizationId
    );

    if (!Number.isInteger(organizationId) || organizationId <= 0) {
      this.errorMessage = 'Organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = organizationId;
    this.loadSubject(subjectId);
  }


  // =========================================================
  // LOAD SUBJECT
  // =========================================================

  private loadSubject(id: number): void {

    this.loading = true;

    this.errorMessage = '';

    this.subjectService
      .getSubjectById(id)
      .subscribe({

        next: (subject: Subject) => {

          if (
            this.organizationId === null ||
            Number(subject.organizationId) !== this.organizationId
          ) {
            this.subject = null;
            this.errorMessage = 'You are not allowed to access this subject.';
            this.loading = false;
            this.cdr.detectChanges();
            return;
          }

          this.subject = subject;

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error: any) => {

          console.error(
            'Failed to load subject:',
            error
          );

          this.subject = null;

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Failed to load subject.';

          this.cdr.detectChanges();
        }

      });
  }


  // =========================================================
  // BACK
  // =========================================================

  goBack(): void {

    this.router.navigate([
      '/academics/subjects'
    ]);
  }


  // =========================================================
  // EDIT
  // =========================================================

  editSubject(): void {

    if (!this.subject) {
      return;
    }

    this.router.navigate([
      '/academics/subjects/edit',
      this.subject.id
    ]);
  }


  // =========================================================
  // STATUS
  // =========================================================

  get statusText(): string {

    if (!this.subject) {
      return '';
    }

    return this.subject.active
      ? 'Active'
      : 'Inactive';
  }

}
