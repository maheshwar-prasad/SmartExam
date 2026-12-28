
import { CommonModule } from '@angular/common';
import { Component, OnInit  , inject,  ChangeDetectorRef} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import {
  AcademicStructure
} from '../../models/academic-structure.model';

import {
  AcademicStructureService
} from '../../services/academic-structure.service';

@Component({
  selector: 'app-academic-structure-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './academic-structure-list.html',
  styleUrl: './academic-structure-list.scss'
})
export class AcademicStructureListComponent implements OnInit {

  academicStructures: AcademicStructure[] = [];
  filteredStructures: AcademicStructure[] = [];

  loading = false;
  errorMessage = '';

  organizationId = this.getAuthenticatedOrganizationId();

  searchText = '';
  selectedSessionId = '';
  selectedClassId = '';
  selectedSectionId = '';
  selectedStatus = '';

  currentPage = 1;
  pageSize = 5;
  private readonly cdr = inject(ChangeDetectorRef);

  constructor(
    private readonly academicStructureService:
      AcademicStructureService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    if (!this.organizationId) {
      this.errorMessage = 'Your login is not associated with an organization. Please sign in again.';
      return;
    }
    this.loadAcademicStructures();
  }

  loadAcademicStructures(): void {
    this.loading = true;
    this.errorMessage = '';

    this.academicStructureService
      .getByOrganization(this.organizationId)
      .subscribe({
        next: response => {
          // Backend tenant filtering is authoritative; this is an additional UI safeguard.
          this.academicStructures = (response ?? []).filter(
            item => Number(item.organizationId) === this.organizationId
          );
          this.applyFilters();
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: error => {
          console.error('Failed to load academic structures', error);
          this.errorMessage =
            error?.error?.message ||
            'Unable to load academic structures.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  applyFilters(): void {
    const search = this.searchText.trim().toLowerCase();

    this.filteredStructures = this.academicStructures.filter(item => {
      const matchesSearch =
        !search ||
        item.name?.toLowerCase().includes(search) ||
        item.code?.toLowerCase().includes(search) ||
        item.classRoomName?.toLowerCase().includes(search) ||
        item.sectionName?.toLowerCase().includes(search);

      const matchesSession =
        !this.selectedSessionId ||
        String(item.academicSessionId) === this.selectedSessionId;

      const matchesClass =
        !this.selectedClassId ||
        String(item.classRoomId) === this.selectedClassId;

      const matchesSection =
        !this.selectedSectionId ||
        String(item.sectionId) === this.selectedSectionId;

      const matchesStatus =
        !this.selectedStatus ||
        String(item.active) === this.selectedStatus;

      return matchesSearch &&
        matchesSession &&
        matchesClass &&
        matchesSection &&
        matchesStatus;
    });

    this.currentPage = 1;
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedSessionId = '';
    this.selectedClassId = '';
    this.selectedSectionId = '';
    this.selectedStatus = '';
    this.applyFilters();
  }

  get sessions(): { id: number; name: string }[] {
    return this.uniqueOptions(
      this.academicStructures.map(item => ({
        id: item.academicSessionId,
        name: item.academicSessionName || String(item.academicSessionId)
      }))
    );
  }

  get classes(): { id: number; name: string }[] {
    return this.uniqueOptions(
      this.academicStructures.map(item => ({
        id: item.classRoomId,
        name: item.classRoomName || String(item.classRoomId)
      }))
    );
  }

  get sections(): { id: number; name: string }[] {
    return this.uniqueOptions(
      this.academicStructures.map(item => ({
        id: item.sectionId,
        name: item.sectionName || String(item.sectionId)
      }))
    );
  }

  private uniqueOptions(
    options: { id: number; name: string }[]
  ): { id: number; name: string }[] {
    const map = new Map<number, string>();

    options.forEach(option => {
      if (option.id != null) {
        map.set(option.id, option.name);
      }
    });

    return Array.from(map, ([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  get paginatedStructures(): AcademicStructure[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredStructures.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(
      1,
      Math.ceil(this.filteredStructures.length / this.pageSize)
    );
  }

  get startRecord(): number {
    return this.filteredStructures.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredStructures.length
    );
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  create(): void {
    this.router.navigate(['/academics/academic-structures/create']);
  }

  view(id: number): void {
    this.router.navigate(['/academics/academic-structures/view', id]);
  }

  edit(id: number): void {
    this.router.navigate(['/academics/academic-structures/edit', id]);
  }

  toggleStatus(item: AcademicStructure): void {
    const request$ = item.active
      ? this.academicStructureService.deactivate(item.id)
      : this.academicStructureService.activate(item.id);

    request$.subscribe({
      next: () => {
        item.active = !item.active;
        this.applyFilters();
        this.cdr.detectChanges();
      },
      error: error => {
        this.errorMessage =
          error?.error?.message || 'Unable to update status.';
      }
    });
  }

  private getAuthenticatedOrganizationId(): number {
    try {
      const rawUser = localStorage.getItem('smartexam_user');
      if (!rawUser) {
        return 0;
      }

      const user: { organizationId?: number | string | null } = JSON.parse(rawUser);
      const organizationId = Number(user?.organizationId);
      return Number.isInteger(organizationId) && organizationId > 0
        ? organizationId
        : 0;
    } catch {
      return 0;
    }
  }

  delete(id: number): void {
    if (!window.confirm('Delete this academic structure?')) {
      return;
    }

    this.academicStructureService.delete(id).subscribe({
      next: () => {
        this.academicStructures =
          this.academicStructures.filter(item => item.id !== id);
        this.applyFilters();
      },
      error: error => {
        this.errorMessage =
          error?.error?.message || 'Unable to delete academic structure.';
      }
    });
  }
}
