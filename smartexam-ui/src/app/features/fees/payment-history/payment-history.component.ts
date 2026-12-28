
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { CollectFeesService } from '../collect-fees/collect-fees.service';
import {
  FeePaymentHistory,
  FeePaymentHistoryPage
} from '../collect-fees/collect-fees.model';

@Component({
  selector: 'app-payment-history',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './payment-history.component.html',
  styleUrl: './payment-history.component.css'
})
export class PaymentHistoryComponent implements OnInit {

  payments: FeePaymentHistory[] = [];

  search = '';
  fromDate = '';
  toDate = '';
  method = '';

  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;

  loading = false;
  errorMessage = '';

  selectedPayment: FeePaymentHistory | null = null;

  constructor(
    private readonly collectFeesService: CollectFeesService
  ) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  loadPayments(): void {
    this.loading = true;
    this.errorMessage = '';

    this.collectFeesService.getPaymentHistory(
      this.search,
      this.fromDate,
      this.toDate,
      this.method,
      this.page,
      this.size
    ).subscribe({
      next: (response: FeePaymentHistoryPage) => {
        this.payments = response.content ?? [];
        this.totalElements = response.totalElements ?? 0;
        this.totalPages = response.totalPages ?? 0;
        this.page = response.number ?? 0;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error?.error?.message ||
          'Unable to load payment history.';
      }
    });
  }

  searchPayments(): void {
    this.page = 0;
    this.loadPayments();
  }

  resetFilters(): void {
    this.search = '';
    this.fromDate = '';
    this.toDate = '';
    this.method = '';
    this.page = 0;
    this.loadPayments();
  }

  previousPage(): void {
    if (this.page > 0) {
      this.page--;
      this.loadPayments();
    }
  }

  nextPage(): void {
    if (this.page + 1 < this.totalPages) {
      this.page++;
      this.loadPayments();
    }
  }

  viewPayment(payment: FeePaymentHistory): void {
    this.selectedPayment = payment;
  }

  closeDetails(): void {
    this.selectedPayment = null;
  }

  printReceipt(payment: FeePaymentHistory): void {
    const printWindow = window.open(
      '',
      '_blank',
      'width=850,height=900'
    );

    if (!printWindow) {
      this.errorMessage = 'Please allow pop-ups to print the receipt.';
      return;
    }

    const escapeHtml = (value: unknown): string =>
      String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[char] ?? char);

    const formatAmount = (amount: number): string =>
      new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
      }).format(amount);

    const allocationRows = (payment.allocations ?? [])
      .map(allocation => `
        <tr>
          <td>${escapeHtml(allocation.feeStructureName)}</td>
          <td>${escapeHtml(allocation.billingPeriod)}</td>
          <td class="amount">
            ${formatAmount(allocation.allocatedAmount)}
          </td>
        </tr>
      `)
      .join('');

    const receiptHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Fee Receipt - ${escapeHtml(payment.receiptNumber)}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            color: #222;
            padding: 35px;
          }

          .receipt {
            max-width: 700px;
            margin: 0 auto;
            border: 1px solid #ccc;
            padding: 30px;
          }

          .header {
            text-align: center;
            border-bottom: 2px solid #2457a7;
            padding-bottom: 18px;
            margin-bottom: 25px;
          }

          .header h1 {
            color: #2457a7;
            margin: 0 0 8px;
          }

          .header h2 {
            margin: 8px 0;
          }

          .details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            margin-bottom: 25px;
          }

          .detail-label {
            color: #666;
            font-size: 12px;
            margin-bottom: 5px;
          }

          .detail-value {
            font-weight: bold;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
          }

          th, td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
          }

          th {
            background: #f2f5fa;
          }

          .amount {
            text-align: right;
          }

          .total {
            text-align: right;
            font-size: 20px;
            font-weight: bold;
            margin-top: 25px;
          }

          .footer {
            text-align: center;
            border-top: 1px solid #ddd;
            margin-top: 40px;
            padding-top: 15px;
            color: #666;
            font-size: 12px;
          }

          @media print {
            body { padding: 0; }
            .receipt { border: none; }
          }
        </style>
      </head>

      <body>
        <div class="receipt">
          <div class="header">
            <h1>MEDHA</h1>
            <p>Learn · Practice · Succeed</p>
            <h2>FEE PAYMENT RECEIPT</h2>
          </div>

          <div class="details">
            <div>
              <div class="detail-label">Receipt Number</div>
              <div class="detail-value">
                ${escapeHtml(payment.receiptNumber)}
              </div>
            </div>

            <div>
              <div class="detail-label">Payment Date</div>
              <div class="detail-value">
                ${escapeHtml(new Date(payment.paidAt).toLocaleString('en-IN'))}
              </div>
            </div>

            <div>
              <div class="detail-label">Student Name</div>
              <div class="detail-value">
                ${escapeHtml(payment.studentName)}
              </div>
            </div>

            <div>
              <div class="detail-label">Roll Number</div>
              <div class="detail-value">
                ${escapeHtml(payment.rollNo)}
              </div>
            </div>

            <div>
              <div class="detail-label">Payment Method</div>
              <div class="detail-value">
                ${escapeHtml(payment.paymentMethod)}
              </div>
            </div>

            <div>
              <div class="detail-label">Transaction Reference</div>
              <div class="detail-value">
                ${escapeHtml(payment.transactionReference || 'N/A')}
              </div>
            </div>
          </div>

          <h3>Fee Details</h3>

          <table>
            <thead>
              <tr>
                <th>Fee Description</th>
                <th>Billing Period</th>
                <th class="amount">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${allocationRows}
            </tbody>
          </table>

          <div class="total">
            Total Paid: ${formatAmount(payment.amount)}
          </div>

          <div class="footer">
            This is a computer-generated fee receipt.
            <br>
            Thank you.
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(receiptHtml);
    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
    };
  }

  get startRecord(): number {
    return this.totalElements === 0
      ? 0 : this.page * this.size + 1;
  }

  get endRecord(): number {
    return Math.min((this.page + 1) * this.size, this.totalElements);
  }
}
