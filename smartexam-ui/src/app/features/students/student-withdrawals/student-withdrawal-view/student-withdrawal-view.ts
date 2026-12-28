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

import {
  StudentWithdrawal
} from '../student-withdrawal.model';

import {
  StudentWithdrawalService
} from '../student-withdrawal.service';


@Component({
  selector: 'app-student-withdrawal-view',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './student-withdrawal-view.html',
  styleUrl: './student-withdrawal-view.scss'
})
export class StudentWithdrawalView implements OnInit {

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly withdrawalService =
    inject(StudentWithdrawalService);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // =====================================================
  // DATA
  // =====================================================

  withdrawal: StudentWithdrawal | null = null;


  // =====================================================
  // STATE
  // =====================================================

  loading = false;

  actionLoading = false;

  errorMessage = '';

  successMessage = '';


  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {

    const id =
      this.route.snapshot.paramMap.get('id');

    const withdrawalId =
      Number(id);

    if (
      !id ||
      Number.isNaN(withdrawalId) ||
      withdrawalId <= 0
    ) {

      this.errorMessage =
        'Invalid withdrawal ID.';

      return;
    }

    this.loadWithdrawal(withdrawalId);
  }


  // =====================================================
  // LOAD
  // =====================================================

  private loadWithdrawal(
    id: number
  ): void {

    this.loading = true;

    this.errorMessage = '';

    this.withdrawalService
      .getById(id)
      .subscribe({

        next: response => {

          this.withdrawal = response;

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: error => {

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load withdrawal record.';

          this.cdr.detectChanges();
        }
      });
  }


  // =====================================================
  // EDIT
  // =====================================================

  edit(): void {

    if (!this.withdrawal) {
      return;
    }

    this.router.navigate([
      '/students/withdrawn',
      this.withdrawal.id,
      'edit'
    ]);
  }


  // =====================================================
  // BACK
  // =====================================================

  backToList(): void {

    this.router.navigate([
      '/students/withdrawn'
    ]);
  }


  // =====================================================
  // ACTIVATE
  // =====================================================

  activate(): void {

    if (
      !this.withdrawal ||
      this.actionLoading
    ) {
      return;
    }

    this.actionLoading = true;

    this.errorMessage = '';

    this.successMessage = '';

    this.withdrawalService
      .activate(this.withdrawal.id)
      .subscribe({

        next: () => {

          if (this.withdrawal) {

            this.withdrawal.active = true;

            this.withdrawal.status = 'ACTIVE';
          }

          this.actionLoading = false;

          this.successMessage =
            'Withdrawal record activated successfully.';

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

  deactivate(): void {

    if (
      !this.withdrawal ||
      this.actionLoading
    ) {
      return;
    }

    const studentName =
      this.withdrawal.studentName ||
      'this student';

    const confirmed =
      window.confirm(
        `Are you sure you want to deactivate the withdrawal record for ${studentName}?`
      );

    if (!confirmed) {
      return;
    }

    this.actionLoading = true;

    this.errorMessage = '';

    this.successMessage = '';

    this.withdrawalService
      .deactivate(this.withdrawal.id)
      .subscribe({

        next: () => {

          if (this.withdrawal) {

            this.withdrawal.active = false;

            this.withdrawal.status = 'INACTIVE';
          }

          this.actionLoading = false;

          this.successMessage =
            'Withdrawal record deactivated successfully.';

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
        .filter(Boolean);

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
  // SUCCESS MESSAGE
  // =====================================================

  private clearSuccessMessage(): void {

    setTimeout(() => {

      this.successMessage = '';

      this.cdr.detectChanges();

    }, 2500);
  }
}
