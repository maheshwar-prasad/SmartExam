import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { Alumni } from '../alumni.model';
import { AlumniService } from '../alumni.service';

@Component({
  selector: 'app-alumni-view',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './alumni-view.html',
  styleUrl: './alumni-view.scss'
})
export class AlumniView implements OnInit {

  private readonly alumniService = inject(AlumniService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  // =====================================================
  // STATE
  // =====================================================

  alumni: Alumni | null = null;

  loading = false;
  actionLoading = false;

  errorMessage = '';
  successMessage = '';

  alumniId: number | null = null;

  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (!id || Number.isNaN(Number(id))) {

      this.errorMessage = 'Invalid alumni ID.';
      return;
    }

    this.alumniId = Number(id);

    this.loadAlumni(this.alumniId);
  }

  // =====================================================
  // LOAD ALUMNI
  // =====================================================

  loadAlumni(id: number): void {

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.alumniService.getById(id).subscribe({

      next: response => {

        this.alumni = response;
        this.loading = false;

        this.cdr.detectChanges();
      },

      error: error => {

        this.loading = false;

        this.errorMessage =
          error?.error?.message ||
          'Unable to load alumni information.';

        this.cdr.detectChanges();
      }
    });
  }

  // =====================================================
  // STUDENT INITIALS
  // =====================================================

  getInitials(): string {

    if (!this.alumni?.studentName) {
      return 'AL';
    }

    const parts = this.alumni.studentName
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }

    return (
      parts[0].charAt(0) +
      parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  }

  // =====================================================
  // STATUS
  // =====================================================

  isActive(): boolean {
    return this.alumni?.active === true;
  }

  // =====================================================
  // ACTIVATE
  // =====================================================

  activate(): void {

    if (!this.alumni || this.actionLoading) {
      return;
    }

    this.actionLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.alumniService.activate(this.alumni.id).subscribe({

      next: () => {

        this.actionLoading = false;

        this.alumni = {
          ...this.alumni!,
          active: true,
          status: 'ACTIVE'
        };

        this.successMessage =
          'Alumni record activated successfully.';

        this.cdr.detectChanges();
      },

      error: error => {

        this.actionLoading = false;

        this.errorMessage =
          error?.error?.message ||
          'Unable to activate alumni record.';

        this.cdr.detectChanges();
      }
    });
  }

  // =====================================================
  // DEACTIVATE
  // =====================================================

  deactivate(): void {

    if (!this.alumni || this.actionLoading) {
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to deactivate this alumni record?'
    );

    if (!confirmed) {
      return;
    }

    this.actionLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.alumniService
      .deactivate(this.alumni.id)
      .subscribe({

        next: () => {

          this.actionLoading = false;

          this.alumni = {
            ...this.alumni!,
            active: false,
            status: 'INACTIVE'
          };

          this.successMessage =
            'Alumni record deactivated successfully.';

          this.cdr.detectChanges();
        },

        error: error => {

          this.actionLoading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to deactivate alumni record.';

          this.cdr.detectChanges();
        }
      });
  }

  // =====================================================
  // EDIT
  // =====================================================

  edit(): void {

    if (!this.alumni) {
      return;
    }

    this.router.navigate([
      '/students/alumni',
      this.alumni.id,
      'edit'
    ]);
  }

  // =====================================================
  // BACK
  // =====================================================

  backToList(): void {

    this.router.navigate([
      '/students/alumni'
    ]);
  }

  // =====================================================
  // FORMAT DATE
  // =====================================================

  formatDate(date?: string): string {

    if (!date) {
      return '-';
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    );
  }
}
