import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { catchError, finalize, forkJoin, of } from 'rxjs';

import { HostelService } from './hostel.service';
import { HostelReport, HostelRow, HostelSection } from './hostel.model';

interface HostelOption {
  id: number;
  label: string;
}

interface HostelField {
  key: string;
  label: string;
  type?: string;
  required?: boolean;
  select?: boolean;
}

@Component({
  selector: 'app-hostel-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './hostel-page.component.html',
  styleUrl: './hostel-page.component.scss'
})
export class HostelPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(HostelService);
  private readonly cdr = inject(ChangeDetectorRef);
  section: HostelSection = 'hostels';
  title = 'Hostels';
  rows: HostelRow[] = [];
  report: HostelReport | null = null;

  // Client-side pagination shared by every Hostel list.
  pageSize = 5;
  currentPage = 1;

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.rows.length / this.pageSize));
  }

  get paginatedRows(): HostelRow[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.rows.slice(start, start + this.pageSize);
  }

  get pageStart(): number {
    return this.rows.length ? (this.currentPage - 1) * this.pageSize + 1 : 0;
  }

  get pageEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.rows.length);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(1, page), this.totalPages);
  }

  onPageSizeChange(size: number): void {
    this.pageSize = Number(size) || 5;
    this.currentPage = 1;
  }

  loading = false;
  saving = false;
  error = '';
  success = '';
  form: Record<string, any> = {};
  editId: number | null = null;
  selectedFee: HostelRow | null = null;
  paymentHistory: HostelRow[] = [];
  paymentHistoryFee: HostelRow | null = null;
  paymentHistoryLoading = false;

  // Lookup collections used by the dependent dropdowns.
  lookupLoading = false;
  hostels: HostelRow[] = [];
  buildings: HostelRow[] = [];
  rooms: HostelRow[] = [];
  beds: HostelRow[] = [];
  allocations: HostelRow[] = [];
  students: HostelRow[] = [];

  readonly titles: Record<HostelSection, string> = {
    hostels: 'Hostels',
    buildings: 'Buildings',
    rooms: 'Rooms',
    beds: 'Beds',
    allocation: 'Hostel Allocation',
    attendance: 'Hostel Attendance',
    fees: 'Hostel Fees',
    reports: 'Hostel Reports'
  };

  readonly fields: Record<Exclude<HostelSection, 'reports'>, HostelField[]> = {
    hostels: [
      { key: 'name', label: 'Hostel Name', required: true },
      { key: 'hostelCode', label: 'Hostel Code', required: true },
      { key: 'hostelType', label: 'Hostel Type', select: true },
      { key: 'gender', label: 'Gender', select: true },
      { key: 'address', label: 'Address' },
      { key: 'contactNumber', label: 'Contact Number' },
      { key: 'wardenName', label: 'Warden Name' },
      { key: 'wardenContact', label: 'Warden Contact' },
      { key: 'status', label: 'Status', select: true },
      { key: 'notes', label: 'Notes' }
    ],
    buildings: [
      { key: 'hostelId', label: 'Hostel', select: true, required: true },
      { key: 'buildingName', label: 'Building Name', required: true },
      { key: 'buildingCode', label: 'Building Code' },
      { key: 'floorCount', label: 'Number of Floors', type: 'number' },
      { key: 'description', label: 'Description' },
      { key: 'status', label: 'Status', select: true }
    ],
    rooms: [
      { key: 'hostelId', label: 'Hostel', select: true, required: true },
      { key: 'buildingId', label: 'Building', select: true, required: true },
      { key: 'roomNumber', label: 'Room Number', required: true },
      { key: 'floorNumber', label: 'Floor Number', type: 'number' },
      { key: 'roomType', label: 'Room Type', select: true },
      { key: 'capacity', label: 'Capacity', type: 'number', required: true },
      { key: 'monthlyFee', label: 'Monthly Fee', type: 'number', required: true },
      { key: 'amenities', label: 'Amenities' },
      { key: 'status', label: 'Status', select: true }
    ],
    beds: [
      { key: 'hostelId', label: 'Hostel', select: true, required: true },
      { key: 'buildingId', label: 'Building', select: true, required: true },
      { key: 'roomId', label: 'Room', select: true, required: true },
      { key: 'bedNumber', label: 'Bed Number', required: true },
      { key: 'status', label: 'Status', select: true }
    ],
    allocation: [
      { key: 'studentId', label: 'Student', select: true, required: true },
      { key: 'hostelId', label: 'Hostel', select: true, required: true },
      { key: 'buildingId', label: 'Building', select: true, required: true },
      { key: 'roomId', label: 'Room', select: true, required: true },
      { key: 'bedId', label: 'Available Bed', select: true, required: true },
      { key: 'academicYear', label: 'Academic Year', required: true },
      { key: 'checkInDate', label: 'Check-in Date', type: 'date', required: true },
      { key: 'expectedCheckOut', label: 'Expected Check-out', type: 'date' },
      { key: 'monthlyFee', label: 'Monthly Fee', type: 'number', required: true },
      { key: 'remarks', label: 'Remarks' }
    ],
    attendance: [
      { key: 'allocationId', label: 'Hostel Allocation', select: true, required: true },
      { key: 'attendanceDate', label: 'Attendance Date', type: 'date', required: true },
      { key: 'status', label: 'Attendance Status', select: true, required: true },
      { key: 'remarks', label: 'Remarks' }
    ],
    fees: [
      { key: 'allocationId', label: 'Hostel Allocation', select: true, required: true },
      { key: 'feeMonth', label: 'Fee Month (YYYY-MM)', required: true },
      { key: 'amountDue', label: 'Amount Due', type: 'number', required: true },
      { key: 'dueDate', label: 'Due Date', type: 'date' }
    ]
  };

  ngOnInit(): void {
    this.section = this.route.snapshot.data['section'] ?? 'hostels';
    this.title = this.titles[this.section];
    this.loadLookups();
    this.load();
  }

  get fieldsFor(): HostelField[] {
    return this.section === 'reports' ? [] : this.fields[this.section];
  }

  private loadLookups(): void {
    this.lookupLoading = true;

    forkJoin({
      hostels: this.api.list('hostels').pipe(catchError(() => of([] as HostelRow[]))),
      buildings: this.api.list('buildings').pipe(catchError(() => of([] as HostelRow[]))),
      rooms: this.api.list('rooms').pipe(catchError(() => of([] as HostelRow[]))),
      beds: this.api.list('beds').pipe(catchError(() => of([] as HostelRow[]))),
      allocations: this.api.list('allocation').pipe(catchError(() => of([] as HostelRow[]))),
      students: this.api.listStudents().pipe(catchError(() => of({ content: [] })))
    }).pipe(finalize(() => {
      this.lookupLoading = false;
      this.cdr.detectChanges();
    })).subscribe(data => {
      this.hostels = data.hostels ?? [];
      this.buildings = data.buildings ?? [];
      this.rooms = data.rooms ?? [];
      this.beds = data.beds ?? [];
      this.allocations = data.allocations ?? [];
      this.students = Array.isArray(data.students) ? data.students : (data.students?.content ?? []);
    });
  }

  isSelectField(field: HostelField): boolean {
    return !!field.select;
  }

  /** True when the selected option must be submitted as a numeric database ID. */
  isReferenceField(key: string): boolean {
    return [
      'hostelId', 'buildingId', 'roomId', 'bedId',
      'studentId', 'allocationId'
    ].includes(key);
  }

  optionsFor(field: HostelField): HostelOption[] {
    const active = (row: HostelRow): boolean =>
      row['active'] !== false &&
      String(row['status'] ?? 'ACTIVE').toUpperCase() === 'ACTIVE';

    const idOf = (row: HostelRow): number => Number(row['id']);
    const nameOf = (row: HostelRow, keys: string[]): string => {
      for (const key of keys) {
        const value = row[key];
        if (value !== null && value !== undefined && String(value).trim()) {
          return String(value);
        }
      }
      return `Record #${row.id}`;
    };
    const options = (items: HostelRow[], labelKeys: string[]): HostelOption[] =>
      items.filter(active).map(row => ({ id: idOf(row), label: `${nameOf(row, labelKeys)} (ID: ${row.id})` }));

    switch (field.key) {
      case 'hostelId':
        return options(this.hostels, ['name', 'hostelCode']);
      case 'buildingId': {
        const hostelId = Number(this.form['hostelId']);
        return options(
          this.buildings.filter(row => !hostelId || this.relationId(row, 'hostel') === hostelId || Number(row['hostelId']) === hostelId),
          ['buildingName', 'buildingCode']
        );
      }
      case 'roomId': {
        const buildingId = Number(this.form['buildingId']);
        const hostelId = Number(this.form['hostelId']);
        return options(
          this.rooms.filter(row =>
            (!buildingId || this.relationId(row, 'building') === buildingId || Number(row['buildingId']) === buildingId) &&
            (!hostelId || this.relationId(row, 'hostel') === hostelId || Number(row['hostelId']) === hostelId)
          ),
          ['roomNumber']
        );
      }
      case 'bedId': {
        const roomId = Number(this.form['roomId']);
        return this.beds
          .filter(row =>
            row['active'] !== false &&
            String(row['status']).toUpperCase() === 'AVAILABLE' &&
            (!roomId || this.relationId(row, 'room') === roomId || Number(row['roomId']) === roomId)
          )
          .map(row => ({
            id: Number(row['id']),
            label: `${nameOf(row, ['bedNumber'])} (ID: ${row.id})`
          }));
      }
      case 'allocationId':
        return options(
          this.allocations.filter(row => String(row['status']).toUpperCase() === 'ACTIVE'),
          ['studentName', 'studentId', 'academicYear']
        );
      case 'studentId':
        return options(this.students, ['fullName', 'name', 'studentName', 'firstName', 'studentCode', 'admissionNo']);
      case 'hostelType':
        return ['BOYS', 'GIRLS', 'COED'].map(label => ({ id: label as unknown as number, label }));
      case 'gender':
        return ['BOYS', 'GIRLS', 'OTHER'].map(label => ({ id: label as unknown as number, label }));
      case 'roomType':
        return ['STANDARD', 'DELUXE', 'DORMITORY', 'AC'].map(label => ({ id: label as unknown as number, label }));
      case 'status':
        if (this.section === 'attendance') {
          return ['PRESENT', 'ABSENT', 'LATE', 'LEAVE'].map(label => ({ id: label as unknown as number, label }));
        }
        if (this.section === 'beds') {
          return ['AVAILABLE', 'INACTIVE'].map(label => ({ id: label as unknown as number, label }));
        }
        return ['ACTIVE', 'INACTIVE'].map(label => ({ id: label as unknown as number, label }));
      default:
        return [];
    }
  }

  private relationId(row: HostelRow, relation: string): number {
    const value = row[relation];
    if (value && typeof value === 'object') {
      return Number((value as Record<string, unknown>)['id'] ?? 0);
    }
    return Number(value ?? row[`${relation}Id`] ?? 0);
  }

  onLookupChange(key: string): void {
    if (key === 'hostelId') {
      this.form['buildingId'] = null;
      this.form['roomId'] = null;
      this.form['bedId'] = null;
    } else if (key === 'buildingId') {
      this.form['roomId'] = null;
      this.form['bedId'] = null;
    } else if (key === 'roomId') {
      this.form['bedId'] = null;
    }
  }

  load(): void {
    this.loading = true;
    this.error = '';

    if (this.section === 'reports') {
      this.api.report()
      .pipe(finalize(() => {
              this.loading = false;
              this.cdr.detectChanges();
            }))
        .subscribe({
          next: data => this.report = data,
          error: error => this.error =
            error?.error?.message ?? 'Unable to load hostel reports.'
        });
      return;
    }

    this.api.list(this.section)
      .pipe(finalize(() => {
                    this.loading = false;
                    this.cdr.detectChanges();
                  }))
      .subscribe({
        next: data => {
          this.rows = data ?? [];
          this.currentPage = 1;
        },
        error: error => this.error =
          error?.error?.message ?? 'Unable to load hostel data.'
      });
  }

  newRecord(): void {
    this.editId = null;
    this.form = {};
    this.error = '';
    this.success = '';
  }

  edit(row: HostelRow): void {
    this.editId = row.id;

    if (this.section === 'attendance') {
      // API responses may expose allocation as an object or as allocationId.
      const allocationValue = row['allocation'];
      const allocationId =
        row['allocationId'] ??
        (allocationValue && typeof allocationValue === 'object'
          ? (allocationValue as Record<string, any>)['id']
          : allocationValue);

      this.form = {
        allocationId,
        attendanceDate: String(row['attendanceDate'] ?? '').substring(0, 10),
        status: row['status'] ?? '',
        remarks: row['remarks'] ?? ''
      };
    } else {
      this.form = { ...row };
    }

    this.error = '';
    this.success = '';
  }

  save(): void {
    if (this.section === 'reports' || this.section === 'allocation' && this.editId) {
      return;
    }

    this.saving = true;
    this.error = '';

    this.api.save(this.section, this.form, this.editId ?? undefined)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          this.success = 'Saved successfully.';
          this.newRecord();
          this.load();
          this.cdr.detectChanges();
        },
        error: error => this.error =
          error?.error?.message ?? 'Unable to save hostel record.'
      });
  }

  deactivate(row: HostelRow): void {
    if (this.section === 'reports' || this.section === 'attendance' ||
        this.section === 'allocation' || this.section === 'fees') {
      return;
    }

    if (!confirm('Are you sure you want to deactivate this record?')) {
      return;
    }

    this.api.deactivate(this.section, row.id).subscribe({
      next: () => {
        this.success = 'Record deactivated.';
        this.load();
      },
      error: error => this.error =
        error?.error?.message ?? 'Unable to deactivate record.'
    });
  }

  deleteAttendance(row: HostelRow): void {
    if (this.section !== 'attendance') {
      return;
    }

    if (!confirm('Are you sure you want to delete this attendance record?')) {
      return;
    }

    // Reuse the existing generic DELETE endpoint:
    // DELETE /api/v1/hostel/attendance/{id}
    this.api.deactivate('attendance', row.id).subscribe({
      next: () => {
        this.success = 'Hostel attendance deleted successfully.';
        this.error = '';
        if (this.editId === row.id) {
          this.newRecord();
        }
        this.load();
        this.cdr.detectChanges();
      },
      error: error => {
        this.error =
          error?.error?.message ?? 'Unable to delete hostel attendance.';
        this.cdr.detectChanges();
      }
    });
  }

  checkout(row: HostelRow): void {
    if (!confirm('Confirm student hostel check-out?')) {
      return;
    }

    this.api.checkout(row.id).subscribe({
      next: () => {
        this.success = 'Student checked out successfully.';
        this.load();
        this.cdr.detectChanges();
      },
      error: error => this.error =
        error?.error?.message ?? 'Unable to check out student.'
    });
  }

  // Expose numeric conversion to the template for fee action conditions.
  Number(value: unknown): number {
    const parsed = Number(value ?? 0);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  feeBalance(fee: HostelRow): number {
    return Math.max(
      0,
      this.Number(fee['amountDue']) - this.Number(fee['amountPaid'])
    );
  }

  viewFee(row: HostelRow): void {
    this.selectedFee = row;
  }

  closeFeeView(): void {
    this.selectedFee = null;
  }

  printFeeReceipt(fee: HostelRow): void {
    const paid = this.Number(fee['amountPaid']);
    if (paid <= 0) {
      this.error = 'No payment has been recorded for this fee.';
      return;
    }

    const popup = window.open('', '_blank', 'width=800,height=700');
    if (!popup) {
      this.error = 'Please allow pop-ups to print the receipt.';
      return;
    }

    const escapeHtml = (value: unknown): string =>
      String(value ?? '—').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[char] as string);

    const receiptRows = [
      ['Fee ID', fee.id],
      ['Allocation ID', this.value(fee, 'allocation')],
      ['Student ID', fee['studentId']],
      ['Fee Month', fee['feeMonth']],
      ['Amount Due', `₹${this.Number(fee['amountDue']).toFixed(2)}`],
      ['Amount Paid (cumulative)', `₹${paid.toFixed(2)}`],
      ['Outstanding Balance', `₹${this.feeBalance(fee).toFixed(2)}`],
      ['Payment Date', fee['paidOn']],
      ['Payment Mode', fee['paymentMode']],
      ['Transaction Reference', fee['transactionReference']]
    ];

    popup.document.write(`
      <!doctype html>
      <html>
      <head>
        <title>Hostel Fee Receipt - ${escapeHtml(fee.id)}</title>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; padding: 32px; color: #222; }
          h1 { margin-bottom: 4px; }
          .muted { color: #666; margin-bottom: 24px; }
          table { width: 100%; border-collapse: collapse; }
          td { padding: 11px; border-bottom: 1px solid #ddd; }
          td:first-child { font-weight: 600; width: 42%; }
          .note { margin-top: 24px; font-size: 12px; color: #666; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1>Hostel Fee Payment Receipt</h1>
        <div class="muted">MEDHA School ERP</div>
        <table>
          ${receiptRows.map(([label, value]) =>
            `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`
          ).join('')}
        </table>
        <p class="note">This receipt summarizes the cumulative payment recorded against this hostel fee.
        It is not a transaction-wise payment history.</p>
        <button onclick="window.print()">Print</button>
      </body>
      </html>
    `);
    popup.document.close();
  }

  openPaymentHistory(fee: HostelRow): void {
    this.paymentHistoryFee = fee;
    this.paymentHistory = [];
    this.paymentHistoryLoading = true;
    this.error = '';

    this.api.paymentHistory(fee.id)
      .pipe(finalize(() => {
        this.paymentHistoryLoading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: payments => {
          this.paymentHistory = payments ?? [];
        },
        error: error => {
          this.error = error?.error?.message ??
            'Unable to load hostel fee payment history.';
          this.paymentHistoryFee = null;
        }
      });
  }

  closePaymentHistory(): void {
    this.paymentHistoryFee = null;
    this.paymentHistory = [];
  }

  printPaymentReceipt(payment: HostelRow, fee: HostelRow): void {
    const popup = window.open('', '_blank', 'width=800,height=700');
    if (!popup) {
      this.error = 'Please allow pop-ups to print the receipt.';
      return;
    }

    const escapeHtml = (value: unknown): string =>
      String(value ?? '—').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[char] as string);

    const receiptRows = [
      ['Payment ID', payment.id],
      ['Fee ID', fee.id],
      ['Student ID', fee['studentId']],
      ['Allocation ID', this.value(fee, 'allocation')],
      ['Fee Month', fee['feeMonth']],
      ['Payment Date', payment['paidOn']],
      ['Payment Amount', `₹${this.Number(payment['amount']).toFixed(2)}`],
      ['Payment Mode', payment['paymentMode']],
      ['Transaction Reference', payment['transactionReference']]
    ];

    popup.document.write(`
      <!doctype html>
      <html>
      <head>
        <title>Hostel Payment Receipt - ${escapeHtml(payment.id)}</title>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; padding: 32px; color: #222; }
          h1 { margin-bottom: 4px; }
          .muted { color: #666; margin-bottom: 24px; }
          table { width: 100%; border-collapse: collapse; }
          td { padding: 11px; border-bottom: 1px solid #ddd; }
          td:first-child { font-weight: 600; width: 42%; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1>Hostel Fee Payment Receipt</h1>
        <div class="muted">MEDHA School ERP</div>
        <table>
          ${receiptRows.map(([label, value]) =>
            `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`
          ).join('')}
        </table>
        <button onclick="window.print()">Print</button>
      </body>
      </html>
    `);
    popup.document.close();
  }

  payFee(row: HostelRow): void {
    const balance = Number(row['amountDue']) - Number(row['amountPaid']);
    const amount = Number(prompt(`Outstanding balance: ₹${balance}. Enter payment amount:`));

    if (!amount || amount <= 0) {
      return;
    }

    const paymentMode = prompt('Payment mode (CASH/UPI/BANK/CARD):', 'UPI');
    if (!paymentMode) {
      return;
    }

    this.api.payFee(row.id, {
      amount,
      paymentMode,
      paidOn: new Date().toISOString().slice(0, 10)
    }).subscribe({
      next: () => {
        this.success = 'Hostel fee payment recorded.';
        this.load();
        this.cdr.detectChanges();
      },
      error: error => this.error =
        error?.error?.message ?? 'Unable to record payment.'
    });
  }

  value(row: HostelRow, key: string): unknown {
    const value = row[key];
    if (value && typeof value === 'object') {
      const objectValue = value as Record<string, unknown>;
      return objectValue['name'] ?? objectValue['id'] ?? JSON.stringify(value);
    }
    return value;
  }

  exportCsv(): void {
    if (!this.rows.length) {
      return;
    }

    const keys = Object.keys(this.rows[0]);
    const lines = [
      keys.join(','),
      ...this.rows.map(row => keys.map(key => {
        const cell = String(this.value(row, key) ?? '');
        return `"${cell.replace(/"/g, '""')}"`;
      }).join(','))
    ];

    const blob = new Blob([lines.join('\n')], {
      type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hostel-${this.section}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
