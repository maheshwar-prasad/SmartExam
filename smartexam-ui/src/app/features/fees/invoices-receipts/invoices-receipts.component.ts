import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { InvoicesReceiptsService } from './invoices-receipts.service';
import { InvoiceReceipt, InvoiceReceiptPage } from './invoices-receipts.model';

@Component({
  selector: 'app-invoices-receipts',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './invoices-receipts.component.html',
  styleUrl: './invoices-receipts.component.scss'
})
export class InvoicesReceiptsComponent implements OnInit {
  records: InvoiceReceipt[] = [];
  selectedReceipt: InvoiceReceipt | null = null;
  search = '';
  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;
  loading = false;
  receiptLoading = false;
  errorMessage = '';

  constructor(private readonly service: InvoicesReceiptsService,
    private readonly cdr: ChangeDetectorRef
    ) {}

  ngOnInit(): void { this.loadRecords(); }

  loadRecords(): void {
    this.loading = true;
    this.errorMessage = '';
    this.service.getAll(this.search, this.page, this.size)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (response: InvoiceReceiptPage) => {
          const result: any = (response as any)?.data ?? response;
          this.records = Array.isArray(result) ? result : (result?.content ?? []);
          this.totalElements = result?.totalElements ?? this.records.length;
          this.totalPages = result?.totalPages ?? (this.totalElements ? 1 : 0);
          this.page = result?.number ?? 0;
          this.cdr.markForCheck();
        },
        error: error => {
          this.records = [];
          this.cdr.markForCheck();
          this.errorMessage = error?.error?.message ?? 'Unable to load invoices and receipts.';
        }
      });
  }

  applySearch(): void { this.page = 0;
    this.loadRecords();
    this.cdr.markForCheck();
     }
  resetSearch(): void { this.search = '';
    this.page = 0; this.loadRecords();
    this.cdr.markForCheck();
     }
  previousPage(): void { if (this.page > 0) { this.page--;
    this.loadRecords();
    this.cdr.markForCheck();
     } }
  nextPage(): void { if (this.page + 1 < this.totalPages) { this.page++;
    this.loadRecords();
    this.cdr.markForCheck();
    } }

  viewReceipt(row: InvoiceReceipt): void {
    this.receiptLoading = true;
    this.errorMessage = '';

    this.service.getByPaymentId(row.paymentId)
      .pipe(finalize(() => {
        this.receiptLoading = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: receipt => {
          this.selectedReceipt = receipt;
          this.cdr.markForCheck();
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ?? 'Unable to load receipt details.';
          this.cdr.markForCheck();
        }
      });
  }

  closeReceipt(): void { this.selectedReceipt = null;
    this.cdr.markForCheck();
    }

  printReceipt(): void {
    if (!this.selectedReceipt) return;
    window.print();
  }

  trackByPaymentId(_: number, row: InvoiceReceipt): number { return row.paymentId; }

  get startRecord(): number { return this.totalElements ? this.page * this.size + 1 : 0; }
  get endRecord(): number { return Math.min((this.page + 1) * this.size, this.totalElements); }
}
