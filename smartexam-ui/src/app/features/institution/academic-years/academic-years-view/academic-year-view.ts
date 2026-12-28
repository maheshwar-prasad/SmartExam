import {
  CommonModule
} from '@angular/common';

import {
  Component,
  OnInit,
  inject,ChangeDetectorRef
} from '@angular/core';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  finalize
} from 'rxjs';

import {
  AcademicYear
} from '../models/academic-year.model';

import {
  AcademicYearService
} from '../services/academic-year.service';

@Component({
  selector: 'app-academic-year-view',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './academic-year-view.html',
  styleUrl: './academic-year-view.scss'
})
export class AcademicYearViewComponent
  implements OnInit {

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly academicYearService =
    inject(AcademicYearService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly organizationId = 1;

  academicYear: AcademicYear | null = null;

  academicYearId: number | null = null;

  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    const idParam =
      this.route.snapshot.paramMap.get('id');

    if (!idParam) {
      this.errorMessage =
        'Academic year ID is missing.';
      return;
    }

    this.academicYearId =
      Number(idParam);

    if (
      !this.academicYearId ||
      Number.isNaN(this.academicYearId)
    ) {
      this.errorMessage =
        'Invalid academic year ID.';
      return;
    }

    this.loadAcademicYear();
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
        next: (response) => {
          this.academicYear = response;
        },

        error: (error) => {
          this.cdr.detectChanges();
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

  editAcademicYear(): void {
    if (!this.academicYearId) {
      return;
    }

    this.router.navigate([
      '/institution/academic-years/edit',
      this.academicYearId
    ]);
  }

  goBack(): void {
    this.router.navigate([
      '/institution/academic-years'
    ]);
  }
}
