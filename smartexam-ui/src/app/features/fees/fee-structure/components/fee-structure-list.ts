import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { forkJoin, finalize } from 'rxjs';

import {
  FeeStructure, FeeStructureRequest, FeeFrequency, LateFeeType,
  LookupOption, FEE_FREQUENCIES, LATE_FEE_TYPES, PageResponse
} from '../fee-structure.model';
import { FeeStructureService } from '../fee-structure.service';

@Component({
  selector: 'app-fee-structure-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './fee-structure-list.html',
  styleUrl: './fee-structure-list.scss'
})
export class FeeStructureListComponent implements OnInit {
  readonly frequencies = FEE_FREQUENCIES;
  readonly lateFeeTypes = LATE_FEE_TYPES;

  structures: FeeStructure[] = [];
  sessions: LookupOption[] = [];
  categories: LookupOption[] = [];
  classrooms: LookupOption[] = [];

  loading = false;
  saving = false;
  lookupsLoading = false;
  showForm = false;
  editingId: number | null = null;

  searchText = '';
  selectedStatus: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';
  currentPage = 0;
  pageSize = 20;
  totalElements = 0;
  totalPages = 0;

  successMessage = '';
  errorMessage = '';

  form: FeeStructureRequest = this.emptyForm();

  constructor(
    private readonly service: FeeStructureService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadStructures();
  }

  private emptyForm(): FeeStructureRequest {
    return {
      academicSessionId: 0,
      feeCategoryId: 0,
      classRoomId: 0,
      sectionId: null,
      name: '',
      frequency: 'MONTHLY',
      amount: 0,
      dueDay: 10,
      lateFeeType: 'NONE',
      lateFeeValue: 0,
      graceDays: 0,
      effectiveFrom: '',
      effectiveTo: '',
      description: ''
    };
  }

  get activeCount(): number {
    return this.structures.filter(item => item.active).length;
  }

  get filteredStructures(): FeeStructure[] {
    const q = this.searchText.trim().toLowerCase();
    return this.structures.filter(item => {
      const matchesText = !q ||
        (item.name ?? '').toLowerCase().includes(q) ||
        (item.feeCategoryName ?? '').toLowerCase().includes(q) ||
        (item.classRoomName ?? '').toLowerCase().includes(q) ||
        (item.academicSessionName ?? '').toLowerCase().includes(q);
      const matchesStatus = this.selectedStatus === 'ALL' ||
        (this.selectedStatus === 'ACTIVE' && item.active) ||
        (this.selectedStatus === 'INACTIVE' && !item.active);
      return matchesText && matchesStatus;
    });
  }

  loadLookups(): void {
    this.lookupsLoading = true;
    forkJoin({
      sessions: this.service.getAcademicSessions(),
      categories: this.service.getFeeCategories(0, 100),
      classrooms: this.service.getClassRooms()
    }).pipe(finalize(() => {
      this.lookupsLoading = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: result => {
        const sessions = result.sessions;
        this.sessions = Array.isArray(sessions) ? sessions : (sessions?.content ?? []);
        this.categories = result.categories?.content ?? [];
        this.classrooms = result.classrooms ?? [];
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage = this.message(error, 'Unable to load academic sessions, fee categories or classes.');
        this.cdr.markForCheck();
      }
    });
  }

  loadStructures(): void {
    if (this.loading) return;
    this.loading = true;
    this.errorMessage = '';
    this.service.getPage(this.currentPage, this.pageSize)
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: page => {
          this.structures = page?.content ?? [];
          this.totalElements = page?.totalElements ?? 0;
          this.totalPages = page?.totalPages ?? 0;
          if (this.currentPage > 0 && !this.structures.length && this.totalElements > 0) {
            this.currentPage--;
            this.loadStructures();
            return;
          }
          this.cdr.markForCheck();
        },
        error: error => {
          this.structures = [];
          this.totalElements = 0;
          this.totalPages = 0;
          this.errorMessage = this.message(error, 'Unable to load fee structures.');
          this.cdr.markForCheck();
        }
      });
  }

  openCreate(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.clearMessages();
    this.showForm = true;
    this.cdr.markForCheck();
  }

  openEdit(item: FeeStructure): void {
    this.editingId = item.id;
    this.form = {
      academicSessionId: item.academicSessionId,
      feeCategoryId: item.feeCategoryId,
      classRoomId: item.classRoomId,
      sectionId: item.sectionId,
      name: item.name,
      frequency: item.frequency,
      amount: item.amount,
      dueDay: item.dueDay,
      lateFeeType: item.lateFeeType,
      lateFeeValue: item.lateFeeValue,
      graceDays: item.graceDays,
      effectiveFrom: item.effectiveFrom ?? '',
      effectiveTo: item.effectiveTo ?? '',
      description: item.description ?? ''
    };
    this.clearMessages();
    this.showForm = true;
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.form = this.emptyForm();
  }

  onLateFeeTypeChange(): void {
    if (this.form.lateFeeType === 'NONE') this.form.lateFeeValue = 0;
  }

  save(formRef: NgForm): void {
    this.clearMessages();
    if (formRef.invalid || !this.form.academicSessionId ||
        !this.form.feeCategoryId || !this.form.classRoomId) {
      formRef.control.markAllAsTouched();
      this.errorMessage = 'Please complete all required fields.';
      return;
    }
    if (this.form.effectiveFrom && this.form.effectiveTo &&
        this.form.effectiveFrom > this.form.effectiveTo) {
      this.errorMessage = 'Effective-from date must be on or before effective-to date.';
      return;
    }
    const request: FeeStructureRequest = {
      ...this.form,
      name: this.form.name.trim(),
      sectionId: this.form.sectionId || null,
      lateFeeValue: this.form.lateFeeType === 'NONE' ? 0 : Number(this.form.lateFeeValue),
      description: this.form.description?.trim() || undefined
    };
    const updating = this.editingId !== null;
    this.saving = true;
    const request$ = updating
      ? this.service.update(this.editingId!, request)
      : this.service.create(request);

    request$.pipe(finalize(() => {
      this.saving = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: () => {
        this.successMessage = updating
          ? 'Fee structure updated successfully.'
          : 'Fee structure created successfully.';
        this.cancelForm();
        if (!updating) this.currentPage = 0;
        this.loadStructures();
        this.cdr.markForCheck();
      },
      error: error => {
        this.errorMessage = this.message(error, 'Unable to save fee structure.');
        this.cdr.markForCheck();
      }
    });
  }

  toggleStatus(item: FeeStructure): void {
    this.clearMessages();
    const action$ = item.active
      ? this.service.deactivate(item.id)
      : this.service.activate(item.id);
    action$.subscribe({
      next: () => {
        this.successMessage = item.active
          ? 'Fee structure deactivated successfully.'
          : 'Fee structure activated successfully.';
        this.loadStructures();
      },
      error: error => {
        this.errorMessage = this.message(error, 'Unable to update fee structure status.');
        this.cdr.markForCheck();
      }
    });
  }

  previousPage(): void {
    if (this.currentPage > 0 && !this.loading) {
      this.currentPage--;
      this.loadStructures();
    }
  }

  nextPage(): void {
    if (this.currentPage + 1 < this.totalPages && !this.loading) {
      this.currentPage++;
      this.loadStructures();
    }
  }

  refresh(): void {
    this.currentPage = 0;
    this.clearMessages();
    this.loadLookups();
    this.loadStructures();
  }

  frequencyLabel(value: FeeFrequency): string {
    return this.frequencies.find(x => x.value === value)?.label ?? value;
  }

  lateFeeLabel(value: LateFeeType): string {
    return this.lateFeeTypes.find(x => x.value === value)?.label ?? value;
  }

  private message(error: HttpErrorResponse, fallback: string): string {
    return error.error?.message || error.error?.detail || error.error?.error || fallback;
  }

  private clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
