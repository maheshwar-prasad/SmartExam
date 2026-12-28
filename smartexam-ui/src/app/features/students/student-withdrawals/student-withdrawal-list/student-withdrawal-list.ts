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
  StudentWithdrawal,
  WithdrawalStatus
} from '../student-withdrawal.model';

import {
  StudentWithdrawalService
} from '../student-withdrawal.service';


@Component({
  selector: 'app-student-withdrawal-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './student-withdrawal-list.html',
  styleUrl: './student-withdrawal-list.scss'
})
export class StudentWithdrawalList implements OnInit {

  private readonly withdrawalService =
    inject(StudentWithdrawalService);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // =====================================================
  // DATA
  // =====================================================

  withdrawals: StudentWithdrawal[] = [];

  filteredWithdrawals: StudentWithdrawal[] = [];


  // =====================================================
  // STATE
  // =====================================================

  loading = false;

  actionLoading = false;

  errorMessage = '';

  successMessage = '';


  // =====================================================
  // FILTERS
  // =====================================================

  searchTerm = '';

  statusFilter: 'ALL' | WithdrawalStatus = 'ALL';


  // =====================================================
  // PAGINATION
  // =====================================================

  currentPage = 0;

  pageSize = 20;

  totalElements = 0;

  totalPages = 0;


  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {

    this.loadWithdrawals();

  }


  // =====================================================
  // LOAD WITHDRAWALS
  // =====================================================

  loadWithdrawals(): void {

    this.loading = true;

    this.errorMessage = '';

    this.withdrawalService
      .getAll(
        this.currentPage,
        this.pageSize
      )
      .subscribe({

        next: response => {

          this.withdrawals =
            response.content ?? [];

          this.totalElements =
            response.totalElements ?? 0;

          this.totalPages =
            response.totalPages ?? 0;

          this.applyFilters();

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: error => {

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load withdrawn students.';

          this.cdr.detectChanges();
        }
      });
  }


  // =====================================================
  // FILTERS
  // =====================================================

  applyFilters(): void {

    const search =
      this.searchTerm
        .trim()
        .toLowerCase();

    this.filteredWithdrawals =
      this.withdrawals.filter(withdrawal => {

        // -----------------------------------------------
        // Search
        // -----------------------------------------------

        const matchesSearch =
          !search ||
          (withdrawal.studentName ?? '')
            .toLowerCase()
            .includes(search) ||
          (withdrawal.studentCode ?? '')
            .toLowerCase()
            .includes(search) ||
          (withdrawal.admissionNo ?? '')
            .toLowerCase()
            .includes(search) ||
          (withdrawal.mobile ?? '')
            .toLowerCase()
            .includes(search) ||
          (withdrawal.reason ?? '')
            .toLowerCase()
            .includes(search);


        // -----------------------------------------------
        // Status
        // -----------------------------------------------

        const matchesStatus =
          this.statusFilter === 'ALL' ||
          withdrawal.status ===
            this.statusFilter;


        return (
          matchesSearch &&
          matchesStatus
        );
      });
  }


  onSearchChange(): void {

    this.applyFilters();

  }


  onStatusChange(): void {

    this.applyFilters();

  }


  clearFilters(): void {

    this.searchTerm = '';

    this.statusFilter = 'ALL';

    this.applyFilters();

  }


  // =====================================================
  // NAVIGATION
  // =====================================================

  addWithdrawal(): void {

    this.router.navigate([
      '/students/withdrawn/new'
    ]);

  }


  viewWithdrawal(
    id: number
  ): void {

    this.router.navigate([
      '/students/withdrawn',
      id
    ]);

  }


  editWithdrawal(
    id: number
  ): void {

    this.router.navigate([
      '/students/withdrawn',
      id,
      'edit'
    ]);

  }


  // =====================================================
  // ACTIVATE
  // =====================================================

  activate(
    withdrawal: StudentWithdrawal
  ): void {

    if (this.actionLoading) {
      return;
    }

    this.actionLoading = true;

    this.errorMessage = '';

    this.successMessage = '';

    this.withdrawalService
      .activate(withdrawal.id)
      .subscribe({

        next: () => {

          withdrawal.active = true;

          withdrawal.status = 'ACTIVE';

          this.actionLoading = false;

          this.successMessage =
            'Withdrawal record activated successfully.';

          this.applyFilters();

          this.cdr.detectChanges();

          this.clearSuccessMessage();
        },

        error: error => {

          this.actionLoading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to activate withdrawal record.';

          this.cdr.detectChanges();
        }
      });
  }


  // =====================================================
  // DEACTIVATE
  // =====================================================

  deactivate(
    withdrawal: StudentWithdrawal
  ): void {

    if (this.actionLoading) {
      return;
    }

    const confirmed =
      window.confirm(
        `Are you sure you want to deactivate the withdrawal record for ${
          withdrawal.studentName || 'this student'
        }?`
      );

    if (!confirmed) {
      return;
    }

    this.actionLoading = true;

    this.errorMessage = '';

    this.successMessage = '';

    this.withdrawalService
      .deactivate(withdrawal.id)
      .subscribe({

        next: () => {

          withdrawal.active = false;

          withdrawal.status = 'INACTIVE';

          this.actionLoading = false;

          this.successMessage =
            'Withdrawal record deactivated successfully.';

          this.applyFilters();

          this.cdr.detectChanges();

          this.clearSuccessMessage();
        },

        error: error => {

          this.actionLoading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to deactivate withdrawal record.';

          this.cdr.detectChanges();
        }
      });
  }


  // =====================================================
  // PAGINATION
  // =====================================================

  previousPage(): void {

    if (
      this.currentPage <= 0 ||
      this.loading
    ) {
      return;
    }

    this.currentPage--;

    this.loadWithdrawals();

  }


  nextPage(): void {

    if (
      this.currentPage >=
        this.totalPages - 1 ||
      this.loading
    ) {
      return;
    }

    this.currentPage++;

    this.loadWithdrawals();

  }


  goToPage(
    page: number
  ): void {

    if (
      page < 0 ||
      page >= this.totalPages ||
      page === this.currentPage ||
      this.loading
    ) {
      return;
    }

    this.currentPage = page;

    this.loadWithdrawals();

  }


  // =====================================================
  // PAGE NUMBERS
  // =====================================================

  get pages(): number[] {

    if (this.totalPages <= 1) {
      return [];
    }

    const pages: number[] = [];

    const start =
      Math.max(
        0,
        this.currentPage - 2
      );

    const end =
      Math.min(
        this.totalPages - 1,
        this.currentPage + 2
      );

    for (
      let page = start;
      page <= end;
      page++
    ) {
      pages.push(page);
    }

    return pages;
  }


  // =====================================================
  // DATE
  // =====================================================

  formatDate(
    date?: string
  ): string {

    if (!date) {
      return '-';
    }

    const parsedDate =
      new Date(date);

    if (
      Number.isNaN(
        parsedDate.getTime()
      )
    ) {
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


  // =====================================================
  // INITIALS
  // =====================================================

  getInitials(
    name?: string
  ): string {

    if (!name) {
      return 'ST';
    }

    const parts =
      name
        .trim()
        .split(/\s+/)
        .filter(value => !!value);

    if (parts.length === 1) {

      return parts[0]
        .substring(0, 2)
        .toUpperCase();
    }

    return (
      parts[0].charAt(0) +
      parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  }


  // =====================================================
  // SUCCESS MESSAGE
  // =====================================================

  private clearSuccessMessage(): void {

    setTimeout(() => {

      this.successMessage = '';

      this.cdr.detectChanges();

    }, 2500);
  }


  // =====================================================
  // TRACK BY
  // =====================================================

  trackById(
    _index: number,
    withdrawal: StudentWithdrawal
  ): number {

    return withdrawal.id;
  }
}
