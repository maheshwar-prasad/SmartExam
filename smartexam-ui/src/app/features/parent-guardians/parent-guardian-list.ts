import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import {
  ParentGuardian
} from './parent-guardian.model';

import {
  ParentGuardianService,
  PageResponse
} from './parent-guardian.service';

@Component({
  selector: 'app-parent-guardian-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './parent-guardian-list.html',
  styleUrl: './parent-guardian-list.scss'
})
export class ParentGuardianList implements OnInit {

  private readonly service =
    inject(ParentGuardianService);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);

  // =========================================================
  // State
  // =========================================================

  parentGuardians: ParentGuardian[] = [];

  filteredParentGuardians: ParentGuardian[] = [];

  searchTerm = '';

  loading = false;

  errorMessage = '';

  page = 0;

  size = 20;

  totalElements = 0;

  totalPages = 0;

  // =========================================================
  // Lifecycle
  // =========================================================

  ngOnInit(): void {
    this.loadParentGuardians();
  }

  // =========================================================
  // Load
  // =========================================================

  loadParentGuardians(): void {

    this.loading = true;

    this.errorMessage = '';

    this.service
      .getParentGuardians(this.page, this.size)
      .subscribe({

        next: (
          response: PageResponse<ParentGuardian>
        ) => {

          this.parentGuardians =
            response.content ?? [];

          this.filteredParentGuardians =
            [...this.parentGuardians];

          this.totalElements =
            response.totalElements ?? 0;

          this.totalPages =
            response.totalPages ?? 0;

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load parent/guardians',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to load parent/guardians.';

          this.cdr.detectChanges();
        }
      });
  }

  // =========================================================
  // Search
  // =========================================================

  onSearch(): void {

    const term =
      this.searchTerm
        .trim()
        .toLowerCase();

    if (!term) {

      this.filteredParentGuardians =
        [...this.parentGuardians];

      return;
    }

    this.filteredParentGuardians =
      this.parentGuardians.filter(parent => {

        const values = [
          parent.fullName,
          parent.firstName,
          parent.lastName,
          parent.mobile,
          parent.email,
          parent.occupation,
          parent.city
        ];

        return values.some(value =>
          value?.toLowerCase().includes(term)
        );
      });
  }

  clearSearch(): void {

    this.searchTerm = '';

    this.filteredParentGuardians =
      [...this.parentGuardians];
  }

  // =========================================================
  // Add
  // =========================================================

  addParentGuardian(): void {

    this.router.navigate([
      '/parent-guardians',
      'new'
    ]);
  }

  // =========================================================
  // View
  // =========================================================

  viewParentGuardian(
    id: number
  ): void {

    this.router.navigate([
      '/parent-guardians',
      id
    ]);
  }

  // =========================================================
  // Edit
  // =========================================================

  editParentGuardian(
    id: number
  ): void {

    this.router.navigate([
      '/parent-guardians',
      id,
      'edit'
    ]);
  }

  // =========================================================
  // Activate / Deactivate
  // =========================================================

  toggleStatus(
    parent: ParentGuardian
  ): void {

    const action =
      parent.active
        ? this.service.deactivateParentGuardian(parent.id)
        : this.service.activateParentGuardian(parent.id);

    action.subscribe({

      next: () => {

        parent.active =
          !parent.active;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Failed to update parent/guardian status',
          error
        );

        this.errorMessage =
          error?.error?.message ??
          'Unable to update status.';

        this.cdr.detectChanges();
      }
    });
  }

  // =========================================================
  // Pagination
  // =========================================================

  previousPage(): void {

    if (this.page <= 0) {
      return;
    }

    this.page--;

    this.loadParentGuardians();
  }

  nextPage(): void {

    if (this.page >= this.totalPages - 1) {
      return;
    }

    this.page++;

    this.loadParentGuardians();
  }

  // =========================================================
  // Helpers
  // =========================================================

  getStartRecord(): number {

    if (this.totalElements === 0) {
      return 0;
    }

    return this.page * this.size + 1;
  }

  getEndRecord(): number {

    return Math.min(
      (this.page + 1) * this.size,
      this.totalElements
    );
  }

  trackById(
    index: number,
    parent: ParentGuardian
  ): number {

    return parent.id;
  }
}
