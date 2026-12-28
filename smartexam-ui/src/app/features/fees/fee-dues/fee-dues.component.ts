import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { FeeDuesService } from './fee-dues.service';
import {
  FeeDueRow, FeeDuesPreview, GenerateFeeDuesResult, LookupOption
} from './fee-dues.model';

@Component({
  selector: 'app-fee-dues',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './fee-dues.component.html',
  styleUrl: './fee-dues.component.scss'
})
export class FeeDuesComponent implements OnInit {
  sessions: LookupOption[] = [];
  academicSessionId: number | null = null;
  billingMonth = '';
  previewData: FeeDuesPreview | null = null;
  dues: FeeDueRow[] = [];
  generateResult: GenerateFeeDuesResult | null = null;

  loadingSessions = false;
  previewing = false;
  generating = false;
  loadingDues = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private readonly service: FeeDuesService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.billingMonth = new Date().toISOString().slice(0, 7);
    this.loadSessions();
  }

  private rows(response: any): any[] {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.items)) return response.items;
    return [];
  }

  loadSessions(): void {
    this.loadingSessions = true;
    this.service.getAcademicSessions()
      .pipe(finalize(() => {
        this.loadingSessions = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: response => {
          this.sessions = this.rows(response).map(x => ({
            id: Number(x.id),
            name: String(x.name ?? x.sessionName ?? x.academicSessionName ?? `Session #${x.id}`)
          }));
          if (this.sessions.length === 1) this.academicSessionId = this.sessions[0].id;
          this.cdr.markForCheck();
        },
        error: err => this.errorMessage = err?.error?.message ?? 'Unable to load academic sessions.'
      });
  }

  private validate(): boolean {
    this.errorMessage = '';
    this.successMessage = '';
    this.previewData = null;
    this.generateResult = null;
    if (!this.academicSessionId || !this.billingMonth) {
      this.errorMessage = 'Select an academic session and billing month.';
      return false;
    }
    return true;
  }

  preview(): void {
    if (!this.validate()) return;
    this.previewing = true;
    this.service.preview({
      academicSessionId: this.academicSessionId!,
      billingMonth: this.billingMonth
    }).pipe(finalize(() => {
      this.previewing = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: data => {
        this.previewData = data;
        this.dues = [];
        this.cdr.markForCheck();
      },
      error: err => this.errorMessage = err?.error?.message ?? 'Unable to preview monthly dues.'
    });
  }

  generate(): void {
    if (!this.previewData) {
      this.errorMessage = 'Preview the dues before generating them.';
      return;
    }
    if (!this.previewData.rows.length) {
      this.errorMessage = 'There are no new dues to generate for this month.';
      return;
    }
    this.errorMessage = '';
    this.successMessage = '';
    this.generating = true;
    this.service.generate({
      academicSessionId: this.academicSessionId!,
      billingMonth: this.billingMonth
    }).pipe(finalize(() => {
      this.generating = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: result => {
        this.generateResult = result;
        this.successMessage = result.message;
        this.loadDues();
        this.preview();
      },
      error: err => this.errorMessage = err?.error?.message ?? 'Unable to generate dues.'
    });
  }

  loadDues(): void {
    if (!this.academicSessionId || !this.billingMonth) return;
    this.loadingDues = true;
    this.service.getDues(this.academicSessionId, this.billingMonth)
      .pipe(finalize(() => {
        this.loadingDues = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: rows => {
          this.dues = rows;
          this.cdr.markForCheck();
        },
        error: err => this.errorMessage = err?.error?.message ?? 'Unable to load generated dues.'
      });
  }

  get totalGenerated(): number {
    return this.dues.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }

  trackByAssignment(_: number, row: FeeDueRow): number {
    return row.assignmentId;
  }
}
