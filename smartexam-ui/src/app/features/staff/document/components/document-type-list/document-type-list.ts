import { CommonModule } from '@angular/common';
import { Component, OnInit, inject , ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import {
  StaffDocumentType
} from '../../models/staff-document-type.model';

import {
  StaffDocumentTypeService
} from '../../services/staff-document-type.service';

import { AuthService } from '../../../../../core/auth/auth';

@Component({
  selector: 'app-document-type-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './document-type-list.html',
  styleUrl: './document-type-list.scss'
})
export class DocumentTypeListComponent implements OnInit {

  private readonly authService = inject(AuthService);

  private get organizationId(): number {
    const organizationId = this.authService.getUser()?.organizationId;

    if (organizationId == null || !Number.isInteger(Number(organizationId)) || Number(organizationId) <= 0) {
      throw new Error('Organization information is missing. Please log in again.');
    }

    return Number(organizationId);
  }


  private readonly service = inject(
    StaffDocumentTypeService
  );

  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  documentTypes: StaffDocumentType[] = [];

  filteredDocumentTypes: StaffDocumentType[] = [];

  searchText = '';

  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';

  loading = false;

  errorMessage = '';

  page = 0;

  pageSize = 5;

  totalElements = 0;

  displayedStartIndex = 0;

  displayedEndIndex = 0;


  ngOnInit(): void {
    this.loadDocumentTypes();
  }


  loadDocumentTypes(): void {

    this.loading = true;

    this.errorMessage = '';

    this.service
      .getDocumentTypesByOrganization(
        this.organizationId
      )
      .subscribe({
        next: (response) => {

          this.documentTypes = response ?? [];

          this.totalElements =
            this.documentTypes.length;

          this.page = 0;

          this.applyFilters();

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load staff document types',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to load document types.';

          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }


  onSearch(): void {

    this.page = 0;

    this.applyFilters();
  }


  onStatusChange(): void {

    this.page = 0;

    this.applyFilters();
  }


  clearFilters(): void {

    this.searchText = '';

    this.statusFilter = 'ALL';

    this.page = 0;

    this.applyFilters();
  }


  applyFilters(): void {

    const search =
      this.searchText
        .trim()
        .toLowerCase();

    let result =
      this.documentTypes.filter(
        documentType =>
          Number(documentType.organizationId) ===
          this.organizationId
      );

    if (search) {

      result = result.filter(
        documentType =>
          documentType.name
            ?.toLowerCase()
            .includes(search) ||

          documentType.code
            ?.toLowerCase()
            .includes(search) ||

          documentType.description
            ?.toLowerCase()
            .includes(search)
      );
    }

    if (this.statusFilter === 'ACTIVE') {

      result = result.filter(
        documentType =>
          documentType.active === true
      );
    }

    if (this.statusFilter === 'INACTIVE') {

      result = result.filter(
        documentType =>
          documentType.active === false
      );
    }

    this.totalElements = result.length;

    const start =
      this.page * this.pageSize;

    const end =
      start + this.pageSize;

    this.filteredDocumentTypes =
      result.slice(start, end);

    this.displayedStartIndex =
      this.totalElements === 0
        ? 0
        : start + 1;

    this.displayedEndIndex =
      Math.min(
        end,
        this.totalElements
      );
  }


  get totalPages(): number {

    return Math.ceil(
      this.totalElements / this.pageSize
    );
  }


  get canGoPrevious(): boolean {

    return this.page > 0;
  }


  get canGoNext(): boolean {

    return this.page <
      this.totalPages - 1;
  }


  previousPage(): void {

    if (!this.canGoPrevious) {
      return;
    }

    this.page--;

    this.applyFilters();
  }


  nextPage(): void {

    if (!this.canGoNext) {
      return;
    }

    this.page++;

    this.applyFilters();
  }


  goToCreate(): void {

    this.router.navigate([
      '/staff/document-types/create'
    ]);
  }


  viewDocumentType(
    id: number
  ): void {

    this.router.navigate([
      '/staff/document-types/view',
      id
    ]);
  }


  editDocumentType(
    id: number
  ): void {

    this.router.navigate([
      '/staff/document-types/edit',
      id
    ]);
  }


  activateDocumentType(
    documentType: StaffDocumentType
  ): void {

    if (documentType.active) {
      return;
    }

    this.service
      .activateDocumentType(
        documentType.id
      )
      .subscribe({
        next: () => {

          documentType.active = true;

          this.applyFilters();

          alert(
            'Document type activated successfully.'
          );
        },

        error: (error) => {

          console.error(
            'Failed to activate document type',
            error
          );

          alert(
            error?.error?.message ??
            'Failed to activate document type.'
          );
        }
      });
  }


  deactivateDocumentType(
    documentType: StaffDocumentType
  ): void {

    if (!documentType.active) {
      return;
    }

    const confirmed =
      confirm(
        `Are you sure you want to deactivate "${documentType.name}"?`
      );

    if (!confirmed) {
      return;
    }

    this.service
      .deactivateDocumentType(
        documentType.id
      )
      .subscribe({
        next: () => {

          documentType.active = false;

          this.applyFilters();

          alert(
            'Document type deactivated successfully.'
          );
        },

        error: (error) => {

          console.error(
            'Failed to deactivate document type',
            error
          );

          alert(
            error?.error?.message ??
            'Failed to deactivate document type.'
          );
        }
      });
  }
}
