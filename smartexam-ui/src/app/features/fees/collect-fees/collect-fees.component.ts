import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { CollectFeesService } from './collect-fees.service';
import { CollectFeeRequest, FeePaymentMethod, FeePaymentReceipt, OutstandingFeeDue } from './collect-fees.model';

@Component({
  selector: 'app-collect-fees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './collect-fees.component.html',
  styleUrl: './collect-fees.component.scss'
})
export class CollectFeesComponent implements OnInit {
  search = '';
  dues: OutstandingFeeDue[] = [];
  selectedDueIds = new Set<number>();
  amount: number | null = null;
  paymentMethod: FeePaymentMethod = 'CASH';
  transactionReference = '';
  remarks = '';
  receipt: FeePaymentReceipt | null = null;
  loading = false;
  collecting = false;
  errorMessage = '';
  successMessage = '';

  constructor(private readonly service: CollectFeesService,
    private readonly cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.loadDues(); }

  loadDues(): void {
    this.loading = true;
    this.errorMessage = '';
    this.service.getOutstandingDues(this.search)
      .pipe(finalize(() => { this.loading = false; this.cdr.markForCheck(); }))
      .subscribe({
        next: rows => {
          this.dues = rows;
          this.selectedDueIds.clear();
          this.amount = null;
          this.cdr.markForCheck();
        },
        error: err => this.errorMessage = err?.error?.message ?? 'Unable to load outstanding dues.'
      });
  }

  toggleDue(id: number, checked: boolean): void {
    checked ? this.selectedDueIds.add(id) : this.selectedDueIds.delete(id);
    this.amount = this.selectedBalance;
  }

  toggleAll(checked: boolean): void {
    this.selectedDueIds.clear();
    if (checked) this.dues.forEach(d => this.selectedDueIds.add(d.dueId));
    this.amount = this.selectedBalance;
  }

  isSelected(id: number): boolean { return this.selectedDueIds.has(id); }

  get selectedDues(): OutstandingFeeDue[] {
    return this.dues.filter(d => this.selectedDueIds.has(d.dueId));
  }

  get selectedBalance(): number {
    return this.selectedDues.reduce((sum, d) => sum + Number(d.balance), 0);
  }

  get totalOutstanding(): number {
    return this.dues.reduce((sum, d) => sum + Number(d.balance), 0);
  }

  collect(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.receipt = null;

    if (!this.selectedDueIds.size) { this.errorMessage = 'Select at least one fee due.'; return; }
    if (!this.amount || this.amount <= 0) { this.errorMessage = 'Enter a payment amount greater than zero.'; return; }
    if (this.amount > this.selectedBalance) { this.errorMessage = 'Payment cannot exceed selected outstanding balance.'; return; }

    const request: CollectFeeRequest = {
      dueIds: [...this.selectedDueIds],
      amount: this.amount,
      paymentMethod: this.paymentMethod,
      transactionReference: this.transactionReference.trim(),
      remarks: this.remarks.trim()
    };

    this.collecting = true;
    this.service.collect(request)
      .pipe(finalize(() => { this.collecting = false; this.cdr.markForCheck(); }))
      .subscribe({
        next: receipt => {
          this.receipt = receipt;
          this.successMessage = `Payment collected. Receipt ${receipt.receiptNumber}`;
          this.search = '';
          this.loadDues();
          this.cdr.markForCheck();
        },
        error: err => this.errorMessage = err?.error?.message ?? 'Fee collection failed.'
      });
  }

  trackByDue(_: number, row: OutstandingFeeDue): number { return row.dueId; }
}
