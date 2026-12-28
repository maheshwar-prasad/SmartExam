import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { MatIconModule } from '@angular/material/icon';

import {
  ClassSubject
} from '../../models/class-subject.model';

import {
  ClassSubjectService
} from '../../services/class-subject.service';


@Component({
  selector: 'app-class-subject-view',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './class-subject-view.html',
  styleUrl: './class-subject-view.scss'
})
export class ClassSubjectViewComponent implements OnInit {

  private readonly classSubjectService =
    inject(ClassSubjectService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // ============================================================
  // STATE
  // ============================================================

  classSubject: ClassSubject | null = null;

  loading = false;

  errorMessage = '';


  // ============================================================
  // INIT
  // ============================================================

  ngOnInit(): void {

    const id =
      Number(
        this.route.snapshot.paramMap.get('id')
      );

    if (!id || id <= 0) {

      this.errorMessage =
        'Invalid class subject ID.';

      return;

    }

    this.loadClassSubject(id);

  }


  // ============================================================
  // LOAD CLASS SUBJECT
  // ============================================================

  private loadClassSubject(id: number): void {

    this.loading = true;

    this.errorMessage = '';


    this.classSubjectService
      .getClassSubjectById(id)
      .subscribe({

        next: data => {

          this.classSubject = data;

          this.loading = false;

          this.cdr.detectChanges();

        },

        error: error => {

          console.error(
            'Failed to load class subject',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to load class subject.';

          this.loading = false;

          this.cdr.detectChanges();

        }

      });

  }


  // ============================================================
  // EDIT
  // ============================================================

  edit(): void {

    if (!this.classSubject?.id) {
      return;
    }

    this.router.navigate([
      '/academics/class-subjects/edit',
      this.classSubject.id
    ]);

  }


  // ============================================================
  // BACK
  // ============================================================

  back(): void {

    this.router.navigate([
      '/academics/class-subjects'
    ]);

  }


  // ============================================================
  // STATUS
  // ============================================================

  get statusText(): string {

    return this.classSubject?.active
      ? 'Active'
      : 'Inactive';

  }


  // ============================================================
  // DATE FORMAT
  // ============================================================

  formatDate(value?: string | null): string {

    if (!value) {
      return '-';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }
    );
  }
}
