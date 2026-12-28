
import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../../../../core/auth/auth';
import { LeaveRequestService } from '../../../services/leave-request.service';
import {
  LeaveRequest,
  LeaveRequestStatus
} from '../../../models/leave-request.model';

@Component({
  selector: 'app-leave-request-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './leave-request-list.html',
  styleUrl: './leave-request-list.css'
})
export class LeaveRequestListComponent implements OnInit {

  private readonly leaveRequestService = inject(LeaveRequestService);
  private readonly authService = inject(AuthService);
    private readonly cdr = inject(ChangeDetectorRef);

  leaveRequests: LeaveRequest[] = [];
  filteredRequests: LeaveRequest[] = [];
  paginatedRequests: LeaveRequest[] = [];

  searchText = '';
  selectedStatus = 'ALL';

  page = 1;
  pageSize = 5;

  loading = false;
  errorMessage = '';

  organizationId: number | null = null;

  ngOnInit(): void {
    const user = this.authService.getUser();
    this.organizationId = user?.organizationId ?? null;

    if (!this.organizationId) {
      this.errorMessage = 'Organization information is not available for the logged-in user.';
      return;
    }

    this.loadLeaveRequests();
  }

  loadLeaveRequests(): void {
    if (!this.organizationId) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.leaveRequestService
      .getByOrganization(this.organizationId)
      .subscribe({
        next: (data) => {
          this.leaveRequests = data ?? [];
          this.applyFilters();
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error loading leave requests:', error);
          this.errorMessage =
            error?.error?.message || 'Unable to load leave requests.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  applyFilters(): void {
    const search = this.searchText.trim().toLowerCase();

    this.filteredRequests = this.leaveRequests.filter(request => {
      const matchesSearch =
        !search ||
        (request.teacherName || '').toLowerCase().includes(search) ||
        (request.teacherEmployeeCode || '').toLowerCase().includes(search) ||
        (request.leaveTypeName || '').toLowerCase().includes(search);

      const matchesStatus =
        this.selectedStatus === 'ALL' ||
        request.status === this.selectedStatus;
      this.cdr.detectChanges();
      return matchesSearch && matchesStatus;
    });

    this.page = 1;
    this.updatePagination();
  }

  updatePagination(): void {
    const startIndex = (this.page - 1) * this.pageSize;

    this.paginatedRequests = this.filteredRequests.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredRequests.length / this.pageSize));
  }

  get startRecord(): number {
    return this.filteredRequests.length === 0
      ? 0
      : (this.page - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.page * this.pageSize,
      this.filteredRequests.length
    );
  }

  changePageSize(): void {
    this.page = 1;
    this.updatePagination();
  }

  previousPage(): void {
    if (this.page > 1) {
      this.page--;
      this.updatePagination();
    }
  }

  nextPage(): void {
    if (this.page < this.totalPages) {
      this.page++;
      this.updatePagination();
    }
  }

  get pendingCount(): number {
    return this.leaveRequests.filter(r => r.status === 'PENDING').length;
  }

  get approvedCount(): number {
    return this.leaveRequests.filter(r => r.status === 'APPROVED').length;
  }

  get rejectedCount(): number {
    return this.leaveRequests.filter(r => r.status === 'REJECTED').length;
  }

  get cancelledCount(): number {
    return this.leaveRequests.filter(r => r.status === 'CANCELLED').length;
  }

  getStatusClass(status: LeaveRequestStatus): string {
    switch (status) {
      case 'PENDING': return 'status-pending';
      case 'APPROVED': return 'status-approved';
      case 'REJECTED': return 'status-rejected';
      case 'CANCELLED': return 'status-cancelled';
      default: return '';
    }
  }

  trackById(index: number, request: LeaveRequest): number {
    return request.id;
  }
}
