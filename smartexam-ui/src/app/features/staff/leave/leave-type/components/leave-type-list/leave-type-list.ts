import { CommonModule } from '@angular/common';
import { Component, OnInit, inject , ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../../../../../core/auth/auth';
import { LeaveTypeService } from '../../services/leave-type.service';
import { LeaveType } from '../../models/leave-type.model';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-leave-type-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './leave-type-list.html',
  styleUrl: './leave-type-list.scss'
})
export class LeaveTypeListComponent implements OnInit {

  private readonly authService = inject(AuthService);
  private readonly leaveTypeService = inject(LeaveTypeService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  organizationId: number | null = null;

  leaveTypes: LeaveType[] = [];
  filteredLeaveTypes: LeaveType[] = [];

  searchText = '';
  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';

  loading = false;
  errorMessage = '';

  page = 0;
  pageSize = 5;

  ngOnInit(): void {
    const user = this.authService.getUser();
    const organizationId = Number(user?.organizationId);

    if (!user?.userId || !Number.isInteger(organizationId) || organizationId <= 0) {
      this.errorMessage =
        'Your organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = organizationId;
    this.loadLeaveTypes();
  }

  loadLeaveTypes(): void {
    if (!this.organizationId) {
      this.errorMessage =
        'Your organization information is missing. Please log in again.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    console.log(
      'Loading leave types for organization:',
      this.organizationId
    );

    this.leaveTypeService
      .getLeaveTypesByOrganization(this.organizationId)
      .pipe(
        finalize(() => {
          console.log('Leave type API completed');
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: response => {
          console.log('Leave type API response:', response);

          this.leaveTypes = response ?? [];
          this.applyFilters();
        },

        error: error => {
          console.error(
            'Leave type API error:',
            error
          );

          this.leaveTypes = [];
          this.filteredLeaveTypes = [];

          this.errorMessage =
            error?.error?.message ??
            error?.message ??
            'Unable to load leave types.';
        }
      });
  }

  applyFilters(): void {
    const search = this.searchText.trim().toLowerCase();

    let result = this.leaveTypes.filter(
      leaveType =>
        this.organizationId !== null &&
        Number(leaveType.organizationId) === this.organizationId
    );

    if (search) {
      result = result.filter(leaveType =>
        leaveType.name?.toLowerCase().includes(search) ||
        leaveType.code?.toLowerCase().includes(search) ||
        leaveType.description?.toLowerCase().includes(search)
      );
    }

    if (this.statusFilter === 'ACTIVE') {
      result = result.filter(leaveType => leaveType.active === true);
    }

    if (this.statusFilter === 'INACTIVE') {
      result = result.filter(leaveType => leaveType.active === false);
    }

    this.filteredLeaveTypes = result;

    const totalPages = this.totalPages;

    if (totalPages > 0 && this.page >= totalPages) {
      this.page = totalPages - 1;
    }

    if (totalPages === 0) {
      this.page = 0;
    }
  }

  onSearch(): void {
    this.page = 0;
    this.applyFilters();
  }

  onStatusChange(): void {
    this.page = 0;
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchText = '';
    this.statusFilter = 'ALL';
    this.page = 0;

    this.applyFilters();
  }

  get totalElements(): number {
    return this.filteredLeaveTypes.length;
  }

  get totalPages(): number {
    return Math.ceil(
      this.filteredLeaveTypes.length / this.pageSize
    );
  }

  get paginatedLeaveTypes(): LeaveType[] {
    const start = this.page * this.pageSize;

    return this.filteredLeaveTypes.slice(
      start,
      start + this.pageSize
    );
  }

  get displayedStartIndex(): number {
    if (this.totalElements === 0) {
      return 0;
    }

    return this.page * this.pageSize + 1;
  }

  get displayedEndIndex(): number {
    return Math.min(
      (this.page + 1) * this.pageSize,
      this.totalElements
    );
  }

  previousPage(): void {
    if (this.page > 0) {
      this.page--;
    }
  }

  nextPage(): void {
    if (this.page < this.totalPages - 1) {
      this.page++;
    }
  }

  goToCreate(): void {
    this.router.navigate([
      '/staff/leave/leave-types/create'
    ]);
  }

  viewLeaveType(id: number): void {
    this.router.navigate([
      '/staff/leave/leave-types/view',
      id
    ]);
  }

  editLeaveType(id: number): void {
    this.router.navigate([
      '/staff/leave/leave-types/edit',
      id
    ]);
  }

  activateLeaveType(leaveType: LeaveType): void {
    if (!confirm(`Activate "${leaveType.name}"?`)) {
      return;
    }

    this.leaveTypeService
      .activateLeaveType(leaveType.id)
      .subscribe({
        next: () => {
          this.loadLeaveTypes();
        },
        error: error => {
          console.error('Error activating leave type:', error);

          alert(
            error?.error?.message ??
            'Unable to activate leave type.'
          );
        }
      });
  }

  deactivateLeaveType(leaveType: LeaveType): void {
    if (!confirm(`Deactivate "${leaveType.name}"?`)) {
      return;
    }

    this.leaveTypeService
      .deactivateLeaveType(leaveType.id)
      .subscribe({
        next: () => {
          this.loadLeaveTypes();
        },
        error: error => {
          console.error(
            'Error deactivating leave type:',
            error
          );

          alert(
            error?.error?.message ??
            'Unable to deactivate leave type.'
          );
        }
      });
  }

  getStatusText(active: boolean): string {
    return active ? 'Active' : 'Inactive';
  }

  getCarryForwardText(leaveType: LeaveType): string {
    if (!leaveType.carryForwardAllowed) {
      return 'No';
    }

    if (
      leaveType.maxCarryForwardDays !== null &&
      leaveType.maxCarryForwardDays !== undefined
    ) {
      return `Yes (${leaveType.maxCarryForwardDays} days)`;
    }

    return 'Yes';
  }
}
