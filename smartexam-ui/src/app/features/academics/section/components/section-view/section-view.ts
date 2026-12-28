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
import { AuthService } from '../../../../../core/auth/auth';

import { Section } from '../../models/section.model';
import { SectionService } from '../../services/section.service';


@Component({
  selector: 'app-section-view',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './section-view.html',
  styleUrl: './section-view.scss'
})
export class SectionViewComponent implements OnInit {

  private readonly authService =
    inject(AuthService);

  private readonly sectionService =
    inject(SectionService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // ============================================================
  // STATE
  // ============================================================

  section: Section | null = null;

  loading = false;

  errorMessage = '';


  // ============================================================
  // INIT
  // ============================================================

  ngOnInit(): void {

    const id =
      this.route.snapshot.paramMap.get('id');


    if (!id) {

      this.errorMessage =
        'Invalid section ID.';

      return;

    }


    const sectionId =
      Number(id);


    if (
      !sectionId ||
      sectionId <= 0
    ) {

      this.errorMessage =
        'Invalid section ID.';

      return;

    }


    const organizationId = Number(
      this.authService.getUser()?.organizationId
    );

    if (!Number.isInteger(organizationId) || organizationId <= 0) {
      this.errorMessage =
        'Your organization information is missing. Please log in again.';
      return;
    }

    this.loadSection(sectionId, organizationId);

  }


  // ============================================================
  // LOAD SECTION
  // ============================================================

  private loadSection(
    id: number,
    organizationId: number
  ): void {

    this.loading = true;

    this.errorMessage = '';


    this.sectionService
      .getSectionById(id)
      .subscribe({

        next: data => {

          console.log(
            'Section details:',
            data
          );


          if (Number(data.organizationId) !== organizationId) {
            this.section = null;
            this.errorMessage =
              'You are not allowed to access this section.';
            this.loading = false;
            this.cdr.detectChanges();
            return;
          }

          this.section = data;
          this.loading = false;

          this.cdr.detectChanges();

        },

        error: error => {

          console.error(
            'Failed to load section',
            error
          );


          this.errorMessage =
            error?.error?.message ??
            'Failed to load section.';


          this.loading = false;

          this.section = null;

          this.cdr.detectChanges();

        }

      });

  }


  // ============================================================
  // EDIT
  // ============================================================

  editSection(): void {

    if (!this.section) {
      return;
    }


    this.router.navigate([
      '/academics/sections/edit',
      this.section.id
    ]);

  }


  // ============================================================
  // BACK
  // ============================================================

  backToList(): void {

    this.router.navigate([
      '/academics/sections'
    ]);

  }


  // ============================================================
  // FORMAT DATE
  // ============================================================

  formatDate(
    value?: string | null
  ): string {

    if (!value) {
      return '-';
    }


    const date =
      new Date(value);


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
