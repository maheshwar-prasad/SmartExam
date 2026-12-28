import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';

import { LibraryService } from './library.service';
import {
  LibraryBook,
  LibraryCategory,
  LibraryFine,
  LibraryLoan,
  LibraryPerson,
  LibraryReport,
  LibraryReservation,
  LibrarySection
} from './library.model';

@Component({
  selector: 'app-library-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './library-page.component.html',
  styleUrl: './library-page.component.scss'
})
export class LibraryPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(LibraryService);
  private readonly cdr = inject(ChangeDetectorRef);

  section: LibrarySection = 'books';
  title = 'Books';
  peopleMode: 'authors' | 'publishers' = 'authors';

  loading = false;
  saving = false;
  search = '';
  error = '';
  success = '';

  rows: any[] = [];

  // Client-side pagination: show five records per page in every Library table.
  readonly pageSize = 5;
  currentPage = 1;

  get pagedRows(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.rows.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.rows.length / this.pageSize));
  }

  get pageStart(): number {
    return this.rows.length ? (this.currentPage - 1) * this.pageSize + 1 : 0;
  }

  get pageEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.rows.length);
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(1, page), this.totalPages);
  }

  private normalizeRows(response: any): any[] {
    if (Array.isArray(response)) return response;
    if (!response || typeof response !== 'object') return [];

    // Support common Spring/Page and API-wrapper response formats.
    const candidates = [
      response.content,
      response.data,
      response.items,
      response.records,
      response.results,
      response.books,
      response.categories,
      response.authors,
      response.publishers,
      response.loans,
      response.issues,
      response.reservations,
      response.fines
    ];

    const collection = candidates.find(value => Array.isArray(value));
    return collection ?? [];
  }
  books: LibraryBook[] = [];
  categories: LibraryCategory[] = [];
  authors: LibraryPerson[] = [];
  publishers: LibraryPerson[] = [];

  report: LibraryReport | null = null;
  form: any = {};
  editId: number | null = null;
  selectedLoanId: number | null = null;
  fineAmount: number | null = null;

  readonly titles: Record<LibrarySection, string> = {
    books: 'Books',
    categories: 'Book Categories',
    authors: 'Authors',
    publishers: 'Publishers',
    issue: 'Book Issue',
    return: 'Book Return',
    reservations: 'Book Reservations',
    fines: 'Library Fines',
    reports: 'Library Reports'
  };

  ngOnInit(): void {
    this.section = this.route.snapshot.data['section'] ?? 'books';
    this.title = this.titles[this.section];

    if (this.section === 'issue') {
      this.newRecord();
    }

    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.currentPage = 1;

    let request: any;

    switch (this.section) {
      case 'books':
        request = this.api.books(this.search);
        break;
      case 'categories':
        request = this.api.categories();
        break;
      case 'authors':
        request = this.peopleMode === 'authors'
          ? this.api.authors()
          : this.api.publishers();
        break;
      case 'publishers':
        request = this.api.publishers();
        break;
      case 'issue':
      case 'return':
        request = this.api.issues();
        break;
      case 'reservations':
        request = this.api.reservations();
        break;
      case 'fines':
        request = this.api.fines();
        break;
      case 'reports':
        request = this.api.report();
        break;
    }

    request.pipe(finalize(() => {
                          this.loading = false;
                          this.cdr.detectChanges();
                        })).subscribe({
      next: (data: any) => {
        if (this.section === 'reports') {
          this.report = data;
          this.rows = [];
        } else {
          this.rows = this.normalizeRows(data);
          this.currentPage = 1;
        }

        this.loadLookups();
      },
      error: (error: any) => {
        this.error = error?.error?.message ?? 'Unable to load library data.';
      }
    });
  }

  private loadLookups(): void {
    if (['books', 'issue', 'reservations'].includes(this.section)) {
      this.api.books().subscribe(data => this.books = this.normalizeRows(data));
      this.api.categories().subscribe(data => this.categories = this.normalizeRows(data));
      this.api.authors().subscribe(data => this.authors = this.normalizeRows(data));
      this.api.publishers().subscribe(data => this.publishers = this.normalizeRows(data));
    }
  }

  newRecord(): void {
    this.editId = null;
    this.form = {};

    if (this.section === 'books') {
      this.form = { totalCopies: 1 };
    }

    if (this.section === 'categories') {
      this.form = { name: '', code: '' };
    }

    if (this.section === 'authors' || this.section === 'publishers') {
      this.form = { name: '' };
    }

    if (this.section === 'issue') {
      this.form = {
        memberType: 'STUDENT',
        issueDate: new Date().toISOString().slice(0, 10),
        dueDate: this.addDays(14)
      };
    }

    if (this.section === 'reservations') {
      this.form = {
        bookId: null,
        memberType: 'STUDENT',
        memberId: null,
        memberName: '',
        expiresOn: this.addDays(7)
      };
    }

    this.error = '';
    this.success = '';
  }

  edit(row: any): void {
    this.editId = row.id;
    this.form = { ...row };
  }

  cancelForm(): void {
    this.editId = null;
    this.form = {};
  }

  save(): void {
    this.saving = true;
    this.error = '';

    let request: any;

    switch (this.section) {
      case 'books':
        request = this.api.saveBook(this.form, this.editId ?? undefined);
        break;
      case 'categories':
        request = this.api.saveCategory(this.form, this.editId ?? undefined);
        break;
      case 'authors':
        request = this.peopleMode === 'authors'
          ? this.api.saveAuthor(this.form, this.editId ?? undefined)
          : this.api.savePublisher(this.form, this.editId ?? undefined);
        break;
      case 'publishers':
        request = this.api.savePublisher(this.form, this.editId ?? undefined);
        break;
      case 'issue':
        request = this.api.issue(this.form);
        break;
      case 'reservations':
        request = this.api.reserve(this.form);
        break;
      default:
        this.saving = false;
        return;
    }

    request.pipe(
      finalize(() => this.saving = false)
    ).subscribe({
      next: () => {
        this.success = 'Saved successfully.';
        this.cancelForm();
        this.load();
      },
      error: (error: any) => {
        this.error = error?.error?.message ?? 'Unable to save record.';
      }
    });
  }

  remove(row: any): void {
    if (!confirm('Are you sure you want to delete this record?')) {
      return;
    }

    let request: any;

    switch (this.section) {
      case 'books':
        request = this.api.deleteBook(row.id);
        break;
      case 'categories':
        request = this.api.deleteCategory(row.id);
        break;
      case 'authors':
        request = this.peopleMode === 'authors'
          ? this.api.deleteAuthor(row.id)
          : this.api.deletePublisher(row.id);
        break;
      case 'publishers':
        request = this.api.deletePublisher(row.id);
        break;
      case 'reservations':
        request = this.api.cancelReservation(row.id);
        break;
      default:
        return;
    }

    request.subscribe({
      next: () => {
        this.success = 'Action completed.';
        this.load();
      },
      error: (error: any) => {
        this.error = error?.error?.message ?? 'Action failed.';
      }
    });
  }

  returnSelected(): void {
    if (!this.selectedLoanId) {
      this.error = 'Select an issued book.';
      return;
    }

    this.api.returnBook({ loanId: this.selectedLoanId }).subscribe({
      next: () => {
        this.success = 'Book returned successfully.';
        this.selectedLoanId = null;
        this.load();
      },
      error: (error: any) => {
        this.error = error?.error?.message ?? 'Unable to return book.';
      }
    });
  }

  payFine(row: LibraryFine): void {
    const amount = Number(prompt(`Enter payment amount. Balance: ${row.balance}`));

    if (!amount || amount <= 0) {
      return;
    }

    this.api.payFine(row.id, amount).subscribe({
      next: () => {
        this.success = 'Fine payment recorded.';
        this.load();
      },
      error: (error: any) => {
        this.error = error?.error?.message ?? 'Unable to record fine payment.';
      }
    });
  }

  waiveFine(row: LibraryFine): void {
    if (!confirm('Waive this fine?')) {
      return;
    }

    this.api.waiveFine(row.id).subscribe({
      next: () => {
        this.success = 'Fine waived.';
        this.load();
      },
      error: (error: any) => {
        this.error = error?.error?.message ?? 'Unable to waive fine.';
      }
    });
  }

  addDays(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  }

  setPeopleMode(mode: 'authors' | 'publishers'): void {
    this.peopleMode = mode;
    this.title = mode === 'authors' ? 'Authors' : 'Publishers';
    this.cancelForm();
    this.load();
  }

  get issuedLoans(): LibraryLoan[] {
    return this.rows.filter(
      loan => loan.status === 'ISSUED'
    );
  }
}
