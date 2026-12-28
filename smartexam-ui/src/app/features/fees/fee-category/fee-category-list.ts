import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { finalize } from 'rxjs';

import {
  FeeCategory,
  FeeCategoryRequest,
  FeeCategoryType,
  FeeFrequency,
  FEE_CATEGORY_TYPES,
  FEE_FREQUENCIES
} from './fee-category.model';

import { FeeCategoryService } from './fee-category.service';

@Component({
  selector: 'app-fee-category-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './fee-category-list.html',
  styleUrl: './fee-category-list.scss'
})
export class FeeCategoryListComponent implements OnInit {

  readonly categoryTypes = FEE_CATEGORY_TYPES;
  readonly frequencies = FEE_FREQUENCIES;

  categories: FeeCategory[] = [];

  loading = false;
  saving = false;
  showForm = false;

  editingId: number | null = null;

  searchText = '';
  selectedType: FeeCategoryType | '' = '';
  selectedStatus: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';

  currentPage = 0;
  pageSize = 20;
  totalElements = 0;
  totalPages = 0;

  successMessage = '';
  errorMessage = '';

  form: FeeCategoryRequest = this.emptyForm();

  constructor(
    private readonly service: FeeCategoryService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  private emptyForm(): FeeCategoryRequest {
    return {
      name: '',
      code: '',
      categoryType: 'TUITION',
      frequency: 'MONTHLY',
      mandatory: true,
      refundable: false,
      taxApplicable: false,
      description: ''
    };
  }

  get activeCategoryCount(): number {
    return this.categories.filter(category => category.active).length;
  }

  get filteredCategories(): FeeCategory[] {
    const query = this.searchText.trim().toLowerCase();

    return this.categories.filter(category => {
      const matchesText =
        !query ||
        (category.name ?? '').toLowerCase().includes(query) ||
        (category.code ?? '').toLowerCase().includes(query) ||
        this.typeLabel(category.categoryType).toLowerCase().includes(query);

      const matchesType =
        !this.selectedType || category.categoryType === this.selectedType;

      const matchesStatus =
        this.selectedStatus === 'ALL' ||
        (this.selectedStatus === 'ACTIVE' && category.active) ||
        (this.selectedStatus === 'INACTIVE' && !category.active);

      return matchesText && matchesType && matchesStatus;
    });
  }

  loadCategories(): void {
    if (this.loading) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.service.getPage(this.currentPage, this.pageSize)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: page => {
          this.categories = page?.content ?? [];
          this.totalElements = page?.totalElements ?? 0;
          this.totalPages = page?.totalPages ?? 0;

          // If the current page became invalid, move back and reload.
          if (
            this.currentPage > 0 &&
            this.categories.length === 0 &&
            this.totalElements > 0
          ) {
            this.currentPage--;
            this.loadCategories();
            return;
          }

          this.cdr.markForCheck();
        },
        error: (error: HttpErrorResponse) => {
          console.error('Fee category API error:', error);

          this.categories = [];
          this.totalElements = 0;
          this.totalPages = 0;

          this.errorMessage =
            error.error?.message ||
            error.error?.detail ||
            'Unable to load fee categories.';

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

  openEdit(category: FeeCategory): void {
    this.editingId = category.id;
    this.form = {
      name: category.name,
      code: category.code,
      categoryType: category.categoryType,
      frequency: category.frequency,
      mandatory: category.mandatory,
      refundable: category.refundable,
      taxApplicable: category.taxApplicable,
      description: category.description ?? ''
    };

    this.clearMessages();
    this.showForm = true;
    this.cdr.markForCheck();
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.form = this.emptyForm();
    this.cdr.markForCheck();
  }

  save(formRef: NgForm): void {
    this.clearMessages();

    if (formRef.invalid) {
      formRef.control.markAllAsTouched();
      this.errorMessage = 'Please complete all required fields.';
      this.cdr.markForCheck();
      return;
    }

    const request: FeeCategoryRequest = {
      ...this.form,
      name: this.form.name.trim(),
      code: this.form.code.trim().toUpperCase(),
      description: this.form.description?.trim() || undefined
    };

    const updating = this.editingId !== null;
    const request$ = updating
      ? this.service.update(this.editingId!, request)
      : this.service.create(request);

    this.saving = true;
    this.cdr.markForCheck();

    request$
      .pipe(
        finalize(() => {
          this.saving = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: () => {
          this.successMessage = updating
            ? 'Fee category updated successfully.'
            : 'Fee category created successfully.';

          this.cancelForm();
          this.currentPage = updating ? this.currentPage : 0;
          this.loadCategories();
          this.cdr.markForCheck();
        },
        error: (error: HttpErrorResponse) => {
          console.error('Save fee category error:', error);

          this.errorMessage =
            error.error?.message ||
            error.error?.detail ||
            error.error?.error ||
            'Unable to save fee category.';

          this.cdr.markForCheck();
        }
      });
  }

  toggleStatus(category: FeeCategory): void {
    this.clearMessages();

    const wasActive = category.active;
    const action$ = wasActive
      ? this.service.deactivate(category.id)
      : this.service.activate(category.id);

    action$.subscribe({
      next: () => {
        this.successMessage = wasActive
          ? 'Fee category deactivated successfully.'
          : 'Fee category activated successfully.';

        this.loadCategories();
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        console.error('Update fee category status error:', error);

        this.errorMessage =
          error.error?.message ||
          error.error?.detail ||
          'Unable to update fee category status.';

        this.cdr.markForCheck();
      }
    });
  }

  previousPage(): void {
    if (this.currentPage > 0 && !this.loading) {
      this.currentPage--;
      this.loadCategories();
    }
  }

  nextPage(): void {
    if (this.currentPage + 1 < this.totalPages && !this.loading) {
      this.currentPage++;
      this.loadCategories();
    }
  }

  refresh(): void {
    if (this.loading) {
      return;
    }

    this.currentPage = 0;
    this.clearMessages();
    this.loadCategories();
  }

  typeLabel(type: FeeCategoryType): string {
    return this.categoryTypes.find(item => item.value === type)?.label ?? type;
  }

  frequencyLabel(frequency: FeeFrequency): string {
    return this.frequencies.find(item => item.value === frequency)?.label ?? frequency;
  }

  private clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
