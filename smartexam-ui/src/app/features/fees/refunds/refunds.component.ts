import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import { RefundsService } from './refunds.service';
import { FeeRefund, RefundPage, RefundPaymentOption } from './refunds.model';

@Component({
  selector: 'app-refunds',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './refunds.component.html',
  styleUrl: './refunds.component.scss'
})
export class RefundsComponent implements OnInit {
  refunds: FeeRefund[] = [];
  payments: RefundPaymentOption[] = [];
  search = '';
  status = '';
  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
  formVisible = false;
  selectedPaymentId: number | null = null;
  refundAmount: number | null = null;
  reason = '';

  constructor( private readonly service: RefundsService,
    private readonly cdr: ChangeDetectorRef ) {}

  ngOnInit(): void {
    this.loadPayments();
    this.loadRefunds();
  }

  loadPayments(): void {
    this.service.getPaymentHistory(0, 100).subscribe({
      next: response => {
        const rows = Array.isArray(response) ? response : (response?.content ?? []);
        this.payments = rows.map((p: any) => ({
          paymentId: p.paymentId,
          receiptNumber: p.receiptNumber,
          studentName: p.studentName,
          rollNo: p.rollNo,
          amount: Number(p.amount),
          paidAt: p.paidAt
        }));
      },
      error: () => this.errorMessage = 'Unable to load payment receipts for refund selection.'
    });
  }

  loadRefunds(): void {
    this.loading = true;
    this.errorMessage = '';
    this.service.getRefunds(this.search, this.status, this.page, this.size)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (response: RefundPage) => {
          this.refunds = response?.content ?? [];
          this.totalElements = response?.totalElements ?? 0;
          this.totalPages = response?.totalPages ?? 0;
          this.page = response?.number ?? 0;
          this.cdr.markForCheck();
        },
        error: error => {
          this.refunds = [];
          this.cdr.markForCheck();
          this.errorMessage = error?.error?.message ?? 'Unable to load refund records.';
        }
      });
  }

  openCreate(): void {
    this.selectedPaymentId = null;
    this.refundAmount = null;
    this.reason = '';
    this.formVisible = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  closeForm(): void { this.formVisible = false; }

  get selectedPayment(): RefundPaymentOption | undefined {
    return this.payments.find(p => p.paymentId === Number(this.selectedPaymentId));
  }

  get maxRefundAmount(): number {
    return this.selectedPayment?.amount ?? 0;
  }

  save(form: NgForm): void {
    if (form.invalid || this.saving || !this.selectedPaymentId || !this.refundAmount || this.refundAmount <= 0) {
      return;
    }
    this.saving = true;
    this.errorMessage = '';
    this.service.create({
      paymentId: this.selectedPaymentId,
      amount: this.refundAmount,
      reason: this.reason.trim()
    }).pipe(finalize(() => this.saving = false)).subscribe({
      next: result => {
        this.successMessage = `Refund request ${result.refundNumber} created successfully.`;
        this.formVisible = false;
        this.page = 0;
        this.loadRefunds();
        this.cdr.markForCheck();
      },
      error: error => this.errorMessage = error?.error?.message ?? 'Unable to create refund request.'
    });
  }

  approve(refund: FeeRefund): void {
    if (!confirm(`Approve refund ${refund.refundNumber} for ₹${refund.refundAmount}?`)) return;
    this.service.approve(refund.id).subscribe({
      next: () => { this.successMessage = 'Refund approved.';
        this.loadRefunds();
        this.cdr.markForCheck();
         },
      error: error => this.errorMessage = error?.error?.message ?? 'Unable to approve refund.'
    });
  }

  reject(refund: FeeRefund): void {
    const notes = prompt('Enter rejection reason (optional):');
    if (notes === null) return;
    this.service.reject(refund.id, notes).subscribe({
      next: () => { this.successMessage = 'Refund rejected.';
        this.loadRefunds();
        this.cdr.markForCheck();
         },
      error: error => this.errorMessage = error?.error?.message ?? 'Unable to reject refund.'
    });
  }

  process(refund: FeeRefund): void {
    if (!confirm(`Mark refund ${refund.refundNumber} as processed? Confirm that the money has actually been returned.`)) return;
    const notes = prompt('Enter payment / bank reference (optional):') ?? '';
    this.service.process(refund.id, notes).subscribe({
      next: () => { this.successMessage = 'Refund marked as processed.';
        this.loadRefunds();
        this.cdr.markForCheck();
        },
      error: error => this.errorMessage = error?.error?.message ?? 'Unable to process refund.'
    });
  }

  applyFilters(): void { this.page = 0; this.loadRefunds(); }
  resetFilters(): void { this.search = ''; this.status = '';
    this.page = 0; this.loadRefunds();
    this.cdr.markForCheck();
     }
  previousPage(): void { if (this.page > 0) { this.page--;
    this.loadRefunds();
    this.cdr.markForCheck();
     } }
  nextPage(): void { if (this.page + 1 < this.totalPages) {
    this.page++;
    this.loadRefunds();
    this.cdr.markForCheck();
    } }
  trackById(_: number, item: FeeRefund): number { return item.id; }

  get startRecord(): number { return this.totalElements ? this.page * this.size + 1 : 0; }
  get endRecord(): number { return Math.min((this.page + 1) * this.size, this.totalElements); }
}
