import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';

import { TransportService } from './transport.service';
import { TransportReport, TransportRow, TransportSection } from './transport.model';

interface TransportField {
  key: string;
  label: string;
  type?: string;
  required?: boolean;
}

@Component({
  selector: 'app-transport-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transport-page.component.html',
  styleUrl: './transport-page.component.scss'
})
export class TransportPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(TransportService);
  private readonly cdr = inject(ChangeDetectorRef);

  section: TransportSection = 'vehicles';
  title = 'Vehicles';
  rows: TransportRow[] = [];
  report: TransportReport | null = null;

  loading = false;
  saving = false;
  error = '';
  success = '';
  search = '';

  form: Record<string, any> = {};
  editId: number | null = null;

  page = 1;
  pageSize = 5;
  readonly pageSizeOptions = [5, 10, 20, 50];

  readonly titles: Record<TransportSection, string> = {
    vehicles: 'Vehicles',
    drivers: 'Drivers',
    routes: 'Routes',
    stops: 'Route Stops',
    students: 'Student Transport',
    fees: 'Transport Fees',
    reports: 'Transport Reports'
  };

  readonly fields: Record<Exclude<TransportSection, 'reports'>, TransportField[]> = {
    vehicles: [
      { key: 'registrationNumber', label: 'Registration Number', required: true },
      { key: 'vehicleType', label: 'Vehicle Type', required: true },
      { key: 'makeModel', label: 'Make / Model' },
      { key: 'capacity', label: 'Seating Capacity', type: 'number', required: true },
      { key: 'status', label: 'Status' },
      { key: 'insuranceExpiry', label: 'Insurance Expiry', type: 'date' },
      { key: 'fitnessExpiry', label: 'Fitness Expiry', type: 'date' },
      { key: 'permitExpiry', label: 'Permit Expiry', type: 'date' },
      { key: 'pollutionExpiry', label: 'PUC Expiry', type: 'date' },
      { key: 'lastServiceDate', label: 'Last Service', type: 'date' },
      { key: 'nextServiceDate', label: 'Next Service', type: 'date' },
      { key: 'notes', label: 'Notes' }
    ],
    drivers: [
      { key: 'driverCode', label: 'Driver Code', required: true },
      { key: 'fullName', label: 'Full Name', required: true },
      { key: 'mobile', label: 'Mobile' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'licenseNumber', label: 'Driving License Number', required: true },
      { key: 'licenseType', label: 'License Type' },
      { key: 'licenseExpiry', label: 'License Expiry', type: 'date' },
      { key: 'joiningDate', label: 'Joining Date', type: 'date' },
      { key: 'emergencyContact', label: 'Emergency Contact' },
      { key: 'policeVerificationExpiry', label: 'Police Verification Expiry', type: 'date' },
      { key: 'status', label: 'Status' }
    ],
    routes: [
      { key: 'routeCode', label: 'Route Code', required: true },
      { key: 'name', label: 'Route Name', required: true },
      { key: 'startPoint', label: 'Start Point' },
      { key: 'endPoint', label: 'End Point' },
      { key: 'estimatedMinutes', label: 'Estimated Minutes', type: 'number' },
      { key: 'distanceKm', label: 'Distance (KM)', type: 'number' },
      { key: 'morningDeparture', label: 'Morning Departure', type: 'time' },
      { key: 'afternoonDeparture', label: 'Afternoon Departure', type: 'time' },
      { key: 'status', label: 'Status' },
      { key: 'notes', label: 'Notes' }
    ],
    stops: [
      { key: 'routeId', label: 'Route ID', type: 'number', required: true },
      { key: 'name', label: 'Stop Name', required: true },
      { key: 'address', label: 'Address' },
      { key: 'latitude', label: 'Latitude', type: 'number' },
      { key: 'longitude', label: 'Longitude', type: 'number' },
      { key: 'pickupTime', label: 'Pickup Time', type: 'time' },
      { key: 'dropTime', label: 'Drop Time', type: 'time' },
      { key: 'sequenceNo', label: 'Sequence', type: 'number', required: true },
      { key: 'monthlyFee', label: 'Monthly Fee', type: 'number' }
    ],
    students: [
      { key: 'studentId', label: 'Student ID', type: 'number', required: true },
      { key: 'academicYear', label: 'Academic Year', required: true },
      { key: 'routeId', label: 'Route ID', type: 'number', required: true },
      { key: 'stopId', label: 'Stop ID', type: 'number', required: true },
      { key: 'vehicleId', label: 'Vehicle ID', type: 'number' },
      { key: 'pickupRequired', label: 'Pickup Required (true/false)' },
      { key: 'dropRequired', label: 'Drop Required (true/false)' },
      { key: 'monthlyFee', label: 'Monthly Fee', type: 'number', required: true },
      { key: 'startDate', label: 'Start Date', type: 'date', required: true },
      { key: 'endDate', label: 'End Date', type: 'date' },
      { key: 'status', label: 'Status' },
      { key: 'remarks', label: 'Remarks' }
    ],
    fees: [
      { key: 'assignmentId', label: 'Assignment ID', type: 'number', required: true },
      { key: 'feeMonth', label: 'Fee Month (YYYY-MM)', required: true },
      { key: 'amountDue', label: 'Amount Due', type: 'number', required: true },
      { key: 'dueDate', label: 'Due Date', type: 'date' }
    ]
  };

  private readonly fallbackColumns: Record<Exclude<TransportSection, 'reports'>, string[]> = {
    vehicles: ['id', 'registrationNumber', 'vehicleType', 'makeModel', 'capacity', 'status', 'insuranceExpiry', 'fitnessExpiry'],
    drivers: ['id', 'driverCode', 'fullName', 'mobile', 'licenseNumber', 'licenseExpiry', 'status'],
    routes: ['id', 'routeCode', 'name', 'startPoint', 'endPoint', 'distanceKm', 'status'],
    stops: ['id', 'routeId', 'name', 'address', 'pickupTime', 'dropTime', 'sequenceNo', 'monthlyFee'],
    students: ['id', 'studentId', 'academicYear', 'routeId', 'stopId', 'vehicleId', 'monthlyFee', 'status'],
    fees: ['id', 'assignmentId', 'feeMonth', 'amountDue', 'amountPaid', 'dueDate', 'status']
  };

  ngOnInit(): void {
    this.section = this.route.snapshot.data['section'] ?? 'vehicles';
    this.title = this.titles[this.section];
    this.load();
  }

  get fieldsFor(): TransportField[] {
    return this.section === 'reports' ? [] : this.fields[this.section];
  }

  get filteredRows(): TransportRow[] {
    const term = this.search.trim().toLowerCase();
    if (!term) return this.rows;

    return this.rows.filter(row =>
      Object.keys(row).some(key =>
        String(this.value(row, key) ?? '').toLowerCase().includes(term)
      )
    );
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredRows.length / this.pageSize));
  }

  get pagedRows(): TransportRow[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filteredRows.slice(start, start + this.pageSize);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  get firstRecord(): number {
    return this.filteredRows.length ? (this.page - 1) * this.pageSize + 1 : 0;
  }

  get lastRecord(): number {
    return Math.min(this.page * this.pageSize, this.filteredRows.length);
  }

  get columns(): string[] {
    if (this.section === 'reports') return [];
    const first = this.rows[0];
    if (first) {
      return Object.keys(first).filter(key =>
        !['organizationId', 'createdBy', 'updatedBy'].includes(key)
      );
    }
    return this.fallbackColumns[this.section];
  }

  load(): void {
    this.loading = true;
    this.error = '';

    if (this.section === 'reports') {
      this.api.report()
        .pipe(finalize(() => {
              this.loading = false;
              this.cdr.detectChanges();
            })).subscribe({
          next: data => this.report = data,
          error: error => this.error = error?.error?.message ?? 'Unable to load reports.'
        });
      return;
    }

    this.api.list(this.section)
      .pipe(finalize(() => {
        this.loading = false;
        // This component is not refreshing the view after finalize in the
        // current app setup. Trigger detection after loading becomes false.
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (response: unknown) => {
          this.rows = this.normalizeRows(response);
          this.page = 1;
          this.cdr.detectChanges();
        },
        error: error => {
          this.rows = [];
          this.error = error?.error?.message ?? 'Unable to load transport data.';
          this.cdr.detectChanges();
        }
      });
  }

  private normalizeRows(response: unknown): TransportRow[] {
    if (Array.isArray(response)) return response as TransportRow[];
    if (!response || typeof response !== 'object') return [];

    const body = response as Record<string, unknown>;
    for (const key of ['content', 'data', 'items', 'records', 'results']) {
      const candidate = body[key];
      if (Array.isArray(candidate)) return candidate as TransportRow[];
      if (candidate && typeof candidate === 'object') {
        const nested = candidate as Record<string, unknown>;
        for (const nestedKey of ['content', 'items', 'records']) {
          if (Array.isArray(nested[nestedKey])) return nested[nestedKey] as TransportRow[];
        }
      }
    }
    return [];
  }

  onSearchChange(): void {
    this.page = 1;
  }

  onPageSizeChange(): void {
    this.page = 1;
  }

  goToPage(next: number): void {
    if (next >= 1 && next <= this.totalPages) this.page = next;
  }

  newRecord(): void {
    this.editId = null;
    this.form = {};
    this.error = '';
    this.success = '';
  }

  edit(row: TransportRow): void {
    this.editId = row.id;
    this.form = { ...row };
    this.error = '';
    this.success = '';
  }

  save(): void {
    if (this.section === 'reports') return;

    this.saving = true;
    this.error = '';
    this.api.save(this.section, this.form, this.editId ?? undefined)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: response => {
          const savedRows = this.normalizeRows(response);
          if (savedRows.length) {
            const saved = savedRows[0];
            this.rows = this.editId
              ? this.rows.map(row => row.id === this.editId ? saved : row)
              : [saved, ...this.rows.filter(row => row.id !== saved.id)];
          } else if (response && typeof response === 'object' && 'id' in response) {
            const saved = response as TransportRow;
            this.rows = this.editId
              ? this.rows.map(row => row.id === this.editId ? saved : row)
              : [saved, ...this.rows.filter(row => row.id !== saved.id)];
          }

          this.success = 'Saved successfully.';
          this.newRecord();
          this.page = 1;
           this.cdr.detectChanges();
          this.load();
        },
        error: error => this.error = error?.error?.message ?? 'Unable to save record.'
      });
  }

  remove(row: TransportRow): void {
    if (this.section === 'reports' || this.section === 'fees') return;
    if (!confirm('Delete this record?')) return;

    this.api.remove(this.section, row.id).subscribe({
      next: () => {
        this.success = 'Deleted successfully.';
        this.load();
      },
      error: error => this.error = error?.error?.message ?? 'Unable to delete record.'
    });
  }

  pay(row: TransportRow): void {
    if (this.section !== 'fees') return;
    const balance = Number(row['amountDue']) - Number(row['amountPaid']);
    const amount = Number(prompt(`Outstanding balance: ₹${balance}. Enter payment amount:`));
    if (!amount || amount <= 0) return;

    const mode = prompt('Payment mode (CASH/UPI/BANK/CARD):', 'UPI');
    if (!mode) return;

    this.api.payFee(row.id, {
      amount,
      paymentMode: mode,
      paidOn: new Date().toISOString().slice(0, 10)
    }).subscribe({
      next: () => {
        this.success = 'Payment recorded.';
        this.load();
        this.cdr.detectChanges();

      },
      error: error => this.error = error?.error?.message ?? 'Payment failed.'
    });
  }

  value(row: TransportRow, key: string): unknown {
    const cell = row?.[key];
    if (cell && typeof cell === 'object') {
      const objectValue = cell as Record<string, unknown>;
      return objectValue['name'] ?? objectValue['id'] ?? JSON.stringify(cell);
    }
    return cell;
  }

  label(key: string): string {
    return key.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
  }

  exportCsv(): void {
    if (!this.rows.length) return;
    const keys = Object.keys(this.rows[0]);
    const csvRows = [
      keys.join(','),
      ...this.rows.map(row => keys.map(key => {
        const cell = String(this.value(row, key) ?? '');
        return `"${cell.replace(/"/g, '""')}"`;
      }).join(','))
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `transport-${this.section}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
