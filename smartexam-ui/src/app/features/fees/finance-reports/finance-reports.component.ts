import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { FinanceReportsService } from './finance-reports.service';
import { FeeFinanceReport } from './finance-reports.model';

@Component({
  selector: 'app-finance-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './finance-reports.component.html',
  styleUrl: './finance-reports.component.scss'
})
export class FinanceReportsComponent implements OnInit {
  fromDate = this.firstDayOfMonth();
  toDate = this.today();

  report: FeeFinanceReport | null = null;
  loading = false;
  errorMessage = '';

  constructor(private readonly reportsService: FinanceReportsService,
    private readonly cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadReport();
  }

  loadReport(): void {
    this.errorMessage = '';

    if (!this.fromDate || !this.toDate) {
      this.errorMessage = 'Please select both the from date and to date.';
      return;
    }

    if (this.fromDate > this.toDate) {
      this.errorMessage = 'From date cannot be later than to date.';
      return;
    }

    this.loading = true;

    this.reportsService.getSummary(this.fromDate, this.toDate)
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: (response: FeeFinanceReport) => {
          this.report = response;
          this.cdr.markForCheck();

        },
        error: (error: any) => {
          this.report = null;
          this.cdr.markForCheck();
          this.errorMessage = error?.error?.message
            ?? error?.message
            ?? 'Unable to load finance reports. Please try again.';
        }
      });
  }

  resetDates(): void {
    this.fromDate = this.firstDayOfMonth();
    this.toDate = this.today();
    this.cdr.markForCheck();

    this.loadReport();
  }

  exportCsv(): void {
    if (!this.report) {
      return;
    }

    const rows: string[][] = [
      ['MEDHA Technologies - Finance Report'],
      ['From', this.report.fromDate, 'To', this.report.toDate],
      [],
      ['Metric', 'Amount / Count'],
      ['Gross collections', String(this.report.grossCollected ?? 0)],
      ['Processed refunds', String(this.report.processedRefunds ?? 0)],
      ['Net collections', String(this.report.netCollections ?? 0)],
      ['Payment transactions', String(this.report.paymentCount ?? 0)],
      ['Processed refunds count', String(this.report.processedRefundCount ?? 0)],
      ['Total billed (current dues)', String(this.report.totalBilled ?? 0)],
      ['Paid against dues (current balance)', String(this.report.paidAgainstDues ?? 0)],
      ['Outstanding dues (current balance)', String(this.report.outstandingAmount ?? 0)],
      [],
      ['Payment method', 'Amount', 'Transactions'],
      ...(this.report.paymentMethods ?? []).map(item => [
        String(item.method ?? ''),
        String(item.amount ?? 0),
        String(item.transactions ?? 0)
      ]),
      [],
      ['Month', 'Gross collections', 'Processed refunds', 'Net collections'],
      ...(this.report.monthlyTrend ?? []).map(item => [
        String(item.month ?? ''),
        String(item.grossCollected ?? 0),
        String(item.processedRefunds ?? 0),
        String(item.netCollections ?? 0)
      ])
    ];

    // Escape quotes in every cell and use CRLF as the CSV row separator.
    const csv = rows
      .map(row => row
        .map(value => `"${String(value ?? '').replace(/"/g, '""')}"`)
        .join(','))
      .join('\r\n');

    // BOM helps Excel open UTF-8 CSV files correctly.
    const blob = new Blob(['\uFEFF', csv], {
      type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = `medha-finance-report-${this.fromDate}-to-${this.toDate}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(url);
  }

  maxTrendValue(): number {
    const values = this.report?.monthlyTrend?.map(item => Number(item.grossCollected) || 0) ?? [];
    return Math.max(1, ...values);
  }

  barWidth(value: number): number {
    const safeValue = Number(value) || 0;
    return Math.max(0, Math.min(100, (safeValue / this.maxTrendValue()) * 100));
  }

  private today(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private firstDayOfMonth(): string {
    return `${this.today().slice(0, 7)}-01`;
  }
}
