import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import {
  DocumentVerificationStatus,
  StaffDocument
} from '../../models/staff-document.model';

import {
  StaffDocumentService
} from '../../services/staff-document.service';

import { AuthService } from '../../../../../core/auth/auth';

@Component({
  selector: 'app-document-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './document-list.html',
  styleUrl: './document-list.scss'
})
export class DocumentListComponent implements OnInit {

  private readonly authService = inject(AuthService);

  private get organizationId(): number {
    const organizationId = this.authService.getUser()?.organizationId;

    if (organizationId == null || !Number.isInteger(Number(organizationId)) || Number(organizationId) <= 0) {
      throw new Error('Organization information is missing. Please log in again.');
    }

    return Number(organizationId);
  }

  private get currentUserId(): number {
    const userId = this.authService.getUser()?.userId;

    if (userId == null || !Number.isInteger(Number(userId)) || Number(userId) <= 0) {
      throw new Error('Authenticated user information is missing. Please log in again.');
    }

    return Number(userId);
  }


  private readonly service = inject(
    StaffDocumentService
  );

  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  documents: StaffDocument[] = [];

  filteredDocuments: StaffDocument[] = [];

  searchText = '';

  statusFilter:
    | 'ALL'
    | DocumentVerificationStatus = 'ALL';

  activeFilter:
    | 'ALL'
    | 'ACTIVE'
    | 'INACTIVE' = 'ALL';

  loading = false;

  errorMessage = '';

  page = 0;

  pageSize = 5;

  totalElements = 0;

  displayedStartIndex = 0;

  displayedEndIndex = 0;


  ngOnInit(): void {
    this.loadDocuments();
  }


  loadDocuments(): void {

    this.loading = true;

    this.errorMessage = '';

    this.service
      .getDocumentsByOrganization(
        this.organizationId
      )
      .subscribe({

        next: (response) => {

          this.documents = response ?? [];

          this.page = 0;

          this.applyFilters();

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load staff documents',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to load staff documents.';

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


  onActiveChange(): void {

    this.page = 0;

    this.applyFilters();
  }


  clearFilters(): void {

    this.searchText = '';

    this.statusFilter = 'ALL';

    this.activeFilter = 'ALL';

    this.page = 0;

    this.applyFilters();
  }


  applyFilters(): void {

    const search =
      this.searchText
        .trim()
        .toLowerCase();

    let result =
      this.documents.filter(
        document =>
          Number(document.organizationId) ===
          this.organizationId
      );


    if (search) {

      result = result.filter(
        document => {

          const teacherName =
            document.teacherName
              ?.toLowerCase() ?? '';

          const employeeCode =
            document.teacherEmployeeCode
              ?.toLowerCase() ?? '';

          const documentName =
            document.documentName
              ?.toLowerCase() ?? '';

          const documentNumber =
            document.documentNumber
              ?.toLowerCase() ?? '';

          const documentType =
            document.documentTypeName
              ?.toLowerCase() ?? '';

          const documentTypeCode =
            document.documentTypeCode
              ?.toLowerCase() ?? '';

          return (
            teacherName.includes(search) ||
            employeeCode.includes(search) ||
            documentName.includes(search) ||
            documentNumber.includes(search) ||
            documentType.includes(search) ||
            documentTypeCode.includes(search)
          );
        }
      );
    }


    if (this.statusFilter !== 'ALL') {

      result = result.filter(
        document =>
          document.verificationStatus ===
          this.statusFilter
      );
    }


    if (this.activeFilter === 'ACTIVE') {

      result = result.filter(
        document =>
          document.active === true
      );
    }


    if (this.activeFilter === 'INACTIVE') {

      result = result.filter(
        document =>
          document.active === false
      );
    }


    this.totalElements = result.length;

    const start =
      this.page * this.pageSize;

    const end =
      start + this.pageSize;

    this.filteredDocuments =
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
      this.totalElements /
      this.pageSize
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
      '/staff/documents/create'
    ]);
  }


  viewDocument(
    id: number
  ): void {

    this.router.navigate([
      '/staff/documents/view',
      id
    ]);
  }


  editDocument(
    id: number
  ): void {

    this.router.navigate([
      '/staff/documents/edit',
      id
    ]);
  }


  verifyDocument(
    document: StaffDocument
  ): void {

    if (
      document.verificationStatus ===
      'VERIFIED'
    ) {
      return;
    }

    const confirmed =
      confirm(
        `Are you sure you want to verify "${document.documentName}"?`
      );

    if (!confirmed) {
      return;
    }

    this.service
      .verifyDocument(
        document.id,
        this.currentUserId,
        'Document verified'
      )
      .subscribe({

        next: (response) => {

          document.verificationStatus =
            response.verificationStatus;

          document.verifiedBy =
            response.verifiedBy;

          document.verifiedAt =
            response.verifiedAt;

          document.verificationComments =
            response.verificationComments;

          this.applyFilters();

          alert(
            'Document verified successfully.'
          );
        },

        error: (error) => {

          console.error(
            'Failed to verify document',
            error
          );

          alert(
            error?.error?.message ??
            'Failed to verify document.'
          );
        }

      });
  }


  rejectDocument(
    document: StaffDocument
  ): void {

    const comments =
      prompt(
        'Enter rejection comments:',
        'Document is not clear'
      );

    if (comments === null) {
      return;
    }

    if (!comments.trim()) {

      alert(
        'Rejection comments are required.'
      );

      return;
    }

    this.service
      .rejectDocument(
        document.id,
        this.currentUserId,
        comments.trim()
      )
      .subscribe({

        next: (response) => {

          document.verificationStatus =
            response.verificationStatus;

          document.verifiedBy =
            response.verifiedBy;

          document.verifiedAt =
            response.verifiedAt;

          document.verificationComments =
            response.verificationComments;

          this.applyFilters();

          alert(
            'Document rejected successfully.'
          );
        },

        error: (error) => {

          console.error(
            'Failed to reject document',
            error
          );

          alert(
            error?.error?.message ??
            'Failed to reject document.'
          );
        }

      });
  }


  activateDocument(
    document: StaffDocument
  ): void {

    if (document.active) {
      return;
    }

    this.service
      .activateDocument(
        document.id
      )
      .subscribe({

        next: () => {

          document.active = true;

          this.applyFilters();

          alert(
            'Document activated successfully.'
          );
        },

        error: (error) => {

          console.error(
            'Failed to activate document',
            error
          );

          alert(
            error?.error?.message ??
            'Failed to activate document.'
          );
        }

      });
  }


  deactivateDocument(
    document: StaffDocument
  ): void {

    if (!document.active) {
      return;
    }

    const confirmed =
      confirm(
        `Are you sure you want to deactivate "${document.documentName}"?`
      );

    if (!confirmed) {
      return;
    }

    this.service
      .deactivateDocument(
        document.id
      )
      .subscribe({

        next: () => {

          document.active = false;

          this.applyFilters();

          alert(
            'Document deactivated successfully.'
          );
        },

        error: (error) => {

          console.error(
            'Failed to deactivate document',
            error
          );

          alert(
            error?.error?.message ??
            'Failed to deactivate document.'
          );
        }

      });
  }


  getStatusLabel(
    status: DocumentVerificationStatus
  ): string {

    switch (status) {

      case 'VERIFIED':
        return 'Verified';

      case 'REJECTED':
        return 'Rejected';

      default:
        return 'Pending';
    }
  }
}
