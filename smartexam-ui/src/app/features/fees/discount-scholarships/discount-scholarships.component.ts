import { CommonModule, CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import { DiscountScholarshipsService } from './discount-scholarships.service';
import {
  ConcessionStatus, ConcessionType, ConcessionValueType, DiscountScholarship,
  DiscountScholarshipRequest, EnrollmentOption, FeeStructureOption, PageResponse
} from './discount-scholarships.model';

@Component({
  selector: 'app-discount-scholarships',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe, DecimalPipe],
  templateUrl: './discount-scholarships.component.html',
  styleUrl: './discount-scholarships.component.scss'
})
export class DiscountScholarshipsComponent implements OnInit {
  records: DiscountScholarship[] = [];
  enrollments: EnrollmentOption[] = [];
  feeStructures: FeeStructureOption[] = [];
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
  editingId: number | null = null;

  form: DiscountScholarshipRequest = this.emptyForm();

  constructor(
    private readonly service: DiscountScholarshipsService,
    private readonly cdr: ChangeDetectorRef
    ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadRecords();
  }

  private emptyForm(): DiscountScholarshipRequest {
    return {
      enrollmentId: 0, feeStructureId: null, concessionType: 'DISCOUNT',
      title: '', valueType: 'PERCENTAGE', value: 0, reason: '',
      effectiveFrom: new Date().toISOString().slice(0, 10), effectiveTo: null
    };
  }

  loadLookups(): void {
    forkJoin({
      enrollments: this.service.getEnrollments(),
      structures: this.service.getFeeStructures()
    }).subscribe({
      next: result => {
        this.enrollments = (result.enrollments ?? [])
          .filter((x: any) => x.active !== false)
          .map((x: any) => ({
            id: x.id, studentName: x.studentName, rollNo: x.rollNo,
            classRoomName: x.classRoomName, sectionName: x.sectionName
          }));
        const list = Array.isArray(result.structures) ? result.structures : result.structures?.content ?? [];
        this.feeStructures = list.filter((x: any) => x.active !== false)
          .map((x: any) => ({
            id: x.id, name: x.name, amount: x.amount, feeCategoryName: x.feeCategoryName
          }));
      },
      error: () => this.errorMessage = 'Unable to load student or fee structure options.'
    });
  }

  loadRecords(): void {
    this.loading = true;
    this.errorMessage = '';

    this.service.getAll(this.search, this.status, this.page, this.size)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (response: any) => {
          console.log('Discount / Scholarship API response:', response);

          const result = response?.data ?? response;
          this.cdr.markForCheck();
          this.records = Array.isArray(result)
            ? result
            : (result?.content ?? []);

          this.totalElements = result?.totalElements ?? this.records.length;
          this.totalPages = result?.totalPages ?? 1;
          this.page = result?.number ?? 0;

          console.log('Mapped concession records:', this.records);
        },
        error: error => {
          console.error('Concession API error:', error);
          this.cdr.markForCheck();
          this.records = [];
          this.totalElements = 0;
          this.totalPages = 0;

          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            'Unable to load discounts and scholarships.';
        }
      });
  }

  applyFilters(): void { this.page = 0; this.loadRecords(); }

  resetFilters(): void {
    this.search = ''; this.status = ''; this.page = 0; this.loadRecords();
  }

  openCreate(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.formVisible = true;
    this.successMessage = '';
  }

  openEdit(record: DiscountScholarship): void {
    if (record.status === 'APPROVED') return;
    this.editingId = record.id;
    this.form = {
      enrollmentId: record.enrollmentId,
      feeStructureId: record.feeStructureId,
      concessionType: record.concessionType,
      title: record.title,
      valueType: record.valueType,
      value: record.value,
      reason: record.reason,
      effectiveFrom: record.effectiveFrom,
      effectiveTo: record.effectiveTo
    };
    this.formVisible = true;
    this.successMessage = '';
  }

  closeForm(): void { this.formVisible = false; }

  save(formRef: NgForm): void {
    if (formRef.invalid || this.saving) return;
    if (this.form.valueType === 'PERCENTAGE' && this.form.value > 100) {
      this.errorMessage = 'Percentage cannot be greater than 100.';
      return;
    }
    if (this.form.effectiveTo && this.form.effectiveTo < this.form.effectiveFrom) {
      this.errorMessage = 'Effective To cannot be earlier than Effective From.';
      return;
    }
    this.saving = true;
    this.errorMessage = '';
    const request = { ...this.form, feeStructureId: this.form.feeStructureId || null,
      effectiveTo: this.form.effectiveTo || null };
    const action = this.editingId
      ? this.service.update(this.editingId, request)
      : this.service.create(request);
    action.pipe(finalize(() => this.saving = false)).subscribe({
      next: () => {
        this.successMessage = this.editingId
          ? 'Discount / scholarship updated successfully.'
          : 'Discount / scholarship request created successfully.';
        this.formVisible = false;
        this.page = 0;
        this.loadRecords();
      },
      error: error => this.errorMessage = error?.error?.message ?? 'Unable to save the request.'
    });
  }

  approve(record: DiscountScholarship): void {
    if (record.status !== 'PENDING') return;
    if (!confirm(`Approve ${record.title} for ${record.studentName}?`)) return;
    this.service.approve(record.id).subscribe({
      next: () => { this.successMessage = 'Request approved.'; this.loadRecords(); },
      error: error => this.errorMessage = error?.error?.message ?? 'Unable to approve request.'
    });
  }

  reject(record: DiscountScholarship): void {
    if (record.status !== 'PENDING') return;
    const notes = prompt('Enter rejection reason (optional):') ?? '';
    if (notes === null) return;
    this.service.reject(record.id, notes).subscribe({
      next: () => { this.successMessage = 'Request rejected.'; this.loadRecords(); },
      error: error => this.errorMessage = error?.error?.message ?? 'Unable to reject request.'
    });
  }

  previousPage(): void { if (this.page > 0) { this.page--; this.loadRecords(); } }
  nextPage(): void { if (this.page + 1 < this.totalPages) { this.page++; this.loadRecords(); } }

  formatValue(record: DiscountScholarship): string {
    return record.valueType === 'PERCENTAGE' ? `${record.value}%` : `₹${record.value.toFixed(2)}`;
  }

  get startRecord(): number { return this.totalElements === 0 ? 0 : this.page * this.size + 1; }
  get endRecord(): number { return Math.min((this.page + 1) * this.size, this.totalElements); }

  trackById(_: number, record: DiscountScholarship): number { return record.id; }
}
