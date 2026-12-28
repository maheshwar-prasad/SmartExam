import {
  ChangeDetectionStrategy,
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
  Router
} from '@angular/router';

import {
  StaffPageResponse,
  StaffResponse,
  StaffStatus
} from '../../models/staff.model';

import {
  StaffService
} from '../../services/staff.service';

@Component({
  selector: 'app-staff-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './staff-list.html',
  styleUrl: './staff-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StaffListComponent implements OnInit {

  private readonly staffService = inject(StaffService);

  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  staffPage!: StaffPageResponse;

  staffList: StaffResponse[] = [];

  loading = false;

  errorMessage = '';

  /*
   * Local search and filters.
   * These do not call the backend API.
   */
  searchText = '';

  statusFilter = 'ALL';

  activeFilter = 'ALL';

  /*
   * Backend pagination.
   */
  currentPage = 0;

  pageSize = 10;

  totalElements = 0;

  totalPages = 0;

  readonly staffStatuses: StaffStatus[] = [
    'ACTIVE',
    'INACTIVE',
    'ON_LEAVE',
    'RESIGNED',
    'TERMINATED'
  ];

  ngOnInit(): void {
    this.loadStaff();
  }

  /**
   * Loads staff data from backend.
   *
   * This method is called:
   * - When the page loads
   * - When changing pagination
   * - After activate/deactivate/delete
   *
   * Search and filters are handled locally.
   */
  loadStaff(): void {
    this.loading = true;

    this.errorMessage = '';

    this.staffService
      .getStaffPage(
        this.currentPage,
        this.pageSize
      )
      .subscribe({
        next: (response: StaffPageResponse) => {
          this.staffPage = response;

          this.staffList = response.content ?? [];

          this.totalElements = response.totalElements ?? 0;

          this.totalPages = response.totalPages ?? 0;

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: error => {
          console.error(
            'Failed to load staff:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to load staff.';
          this.cdr.detectChanges();
          this.loading = false;
        }
      });
  }

  /**
   * Filters the already loaded staff list locally.
   *
   * No backend API call is made here.
   */
  get filteredStaff(): StaffResponse[] {
    const search = this.searchText
      .trim()
      .toLowerCase();

    return this.staffList.filter(
      (staff: StaffResponse) => {

        const fullName = this.getFullName(staff)
          .toLowerCase();

        const matchesSearch =
          !search ||
          fullName.includes(search) ||
          staff.email?.toLowerCase().includes(search) ||
          staff.phone?.includes(search) ||
          staff.staffCode?.toLowerCase().includes(search) ||
          staff.employeeCode?.toLowerCase().includes(search) ||
          staff.designation?.toLowerCase().includes(search);

        const matchesStatus =
          this.statusFilter === 'ALL' ||
          staff.status === this.statusFilter;

        const matchesActive =
          this.activeFilter === 'ALL' ||
          (
            this.activeFilter === 'ACTIVE' &&
            staff.active === true
          ) ||
          (
            this.activeFilter === 'INACTIVE' &&
            staff.active === false
          );

        return (
          matchesSearch &&
          matchesStatus &&
          matchesActive
        );
      }
    );
  }

  /**
   * Search button action.
   *
   * Search is already handled by filteredStaff.
   * Therefore, no backend API call is required.
   */
  onSearch(): void {
    // Intentionally empty.
    // Angular automatically refreshes filteredStaff
    // when searchText changes.
  }

  /**
   * Local filter change.
   *
   * No backend API call is made.
   */
  onFilterChange(): void {
    // Intentionally empty.
    // Filtering is handled by filteredStaff.
  }

  /**
   * Clears local search and filters.
   *
   * No backend API call is required.
   */
  clearFilters(): void {
    this.searchText = '';

    this.statusFilter = 'ALL';

    this.activeFilter = 'ALL';
  }

  goToPreviousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;

      this.loadStaff();
    }
  }

  goToNextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;

      this.loadStaff();
    }
  }

  goToCreate(): void {
    this.router.navigate([
      '/staff/directory/create'
    ]);
  }

  goToEdit(staffId: number): void {
    this.router.navigate([
      '/staff/directory/edit',
      staffId
    ]);
  }

  activateStaff(staff: StaffResponse): void {
    const confirmed = window.confirm(
      `Activate ${this.getFullName(staff)}?`
    );

    if (!confirmed) {
      return;
    }

    this.loading = true;

    this.staffService
      .activateStaff(staff.id)
      .subscribe({
        next: () => {
          this.loadStaff();
        },

        error: error => {
          console.error(
            'Unable to activate staff:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to activate staff.';

          this.loading = false;
        }
      });
  }

  deactivateStaff(staff: StaffResponse): void {
    const confirmed = window.confirm(
      `Deactivate ${this.getFullName(staff)}?`
    );

    if (!confirmed) {
      return;
    }

    this.loading = true;

    this.staffService
      .deactivateStaff(staff.id)
      .subscribe({
        next: () => {
          this.loadStaff();
        },

        error: error => {
          console.error(
            'Unable to deactivate staff:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to deactivate staff.';

          this.loading = false;
        }
      });
  }

  deleteStaff(staff: StaffResponse): void {
    const confirmed = window.confirm(
      `Delete ${this.getFullName(staff)}? This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    this.loading = true;

    this.staffService
      .deleteStaff(staff.id)
      .subscribe({
        next: () => {

          /*
           * If the last item on a page was deleted,
           * move to the previous page.
           */
          if (
            this.staffList.length === 1 &&
            this.currentPage > 0
          ) {
            this.currentPage--;
          }

          this.loadStaff();
        },

        error: error => {
          console.error(
            'Unable to delete staff:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to delete staff.';

          this.loading = false;
        }
      });
  }

  getFullName(staff: StaffResponse): string {
    return [
      staff.firstName,
      staff.middleName,
      staff.lastName
    ]
      .filter(Boolean)
      .join(' ');
  }

  getInitials(staff: StaffResponse): string {
    const firstName =
      staff.firstName?.charAt(0) || '';

    const lastName =
      staff.lastName?.charAt(0) || '';

    return `${firstName}${lastName}`.toUpperCase();
  }

  trackByStaffId(
    _index: number,
    staff: StaffResponse
  ): number {
    return staff.id;
  }

  goToView(staffId: number): void {
    this.router.navigate([
      '/staff/directory/view',
      staffId
    ]);
  }
}
