import { Component, OnInit , inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { GradingSystem } from '../../models/grading-system.model';
import { GradingSystemService } from '../../services/grading-system.service';
import { AuthService } from '../../../../../core/auth/auth';

@Component({
  selector: 'app-grading-system-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './grading-system-list.html',
  styleUrl: './grading-system-list.scss'
})
export class GradingSystemListComponent implements OnInit {
  organizationId = 0;
  private readonly authService = inject(AuthService);

  gradingSystems: GradingSystem[] = [];
  filteredSystems: GradingSystem[] = [];

  searchText = '';
  statusFilter = 'ALL';

  loading = false;
  errorMessage = '';

  currentPage = 1;
  pageSize = 5;
  private readonly cdr = inject(ChangeDetectorRef);
  constructor(
    private readonly gradingSystemService: GradingSystemService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const organizationId = this.authService.getUser()?.organizationId;

    if (organizationId == null || !Number.isInteger(Number(organizationId)) ||
        Number(organizationId) <= 0) {
      this.errorMessage = 'Organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = Number(organizationId);
    this.loadGradingSystems();
  }

  loadGradingSystems(): void {
    this.loading = true;
    this.errorMessage = '';

    this.gradingSystemService
      .getByOrganization(this.organizationId)
      .subscribe({
        next: data => {
          this.gradingSystems = data ?? [];
          this.applyFilters();
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: error => {
          this.errorMessage =
            error?.error?.message ?? 'Unable to load grading systems.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  applyFilters(): void {
    const search = this.searchText.trim().toLowerCase();

    this.filteredSystems = this.gradingSystems.filter(system => {
      const matchesSearch =
        system.name.toLowerCase().includes(search) ||
        system.code.toLowerCase().includes(search) ||
        (system.description ?? '').toLowerCase().includes(search);

      const matchesStatus =
        this.statusFilter === 'ALL' ||
        (this.statusFilter === 'ACTIVE' && system.active) ||
        (this.statusFilter === 'INACTIVE' && !system.active);

      return matchesSearch && matchesStatus;
    });

    this.currentPage = 1;
  }

  get paginatedSystems(): GradingSystem[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredSystems.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredSystems.length / this.pageSize));
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  create(): void {
    this.router.navigate(['/academics/grading-systems/create']);
  }

  view(id: number): void {
    this.router.navigate(['/academics/grading-systems/view', id]);
  }

  edit(id: number): void {
    this.router.navigate(['/academics/grading-systems/edit', id]);
  }

  toggleStatus(system: GradingSystem): void {
    const operation = system.active
      ? this.gradingSystemService.deactivate(system.id)
      : this.gradingSystemService.activate(system.id);

    operation.subscribe({
      next: () => this.loadGradingSystems(),
      error: error => {
        this.errorMessage =
          error?.error?.message ?? 'Unable to update grading system status.';
      }
    });
  }

  delete(id: number): void {
    if (!confirm('Are you sure you want to delete this grading system?')) {
      return;
    }

    this.gradingSystemService.delete(id).subscribe({
      next: () => this.loadGradingSystems(),
      error: error => {
        this.errorMessage =
          error?.error?.message ?? 'Unable to delete grading system.';
      }
    });
  }

  get visibleCount(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredSystems.length
    );
  }
}
