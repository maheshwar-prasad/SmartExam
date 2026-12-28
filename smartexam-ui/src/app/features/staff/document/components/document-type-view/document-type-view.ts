import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import {
  StaffDocumentType
} from '../../models/staff-document-type.model';

import {
  StaffDocumentTypeService
} from '../../services/staff-document-type.service';

@Component({
  selector: 'app-document-type-view',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './document-type-view.html',
  styleUrl: './document-type-view.scss'
})
export class DocumentTypeViewComponent implements OnInit {

  private readonly service = inject(
    StaffDocumentTypeService
  );

  private readonly route = inject(
    ActivatedRoute
  );

  private readonly router = inject(
    Router
  );
  private readonly cdr = inject(ChangeDetectorRef);

  documentType: StaffDocumentType | null = null;

  documentTypeId: number | null = null;

  loading = false;

  errorMessage = '';


  ngOnInit(): void {

    const id =
      this.route.snapshot.paramMap.get('id');

    if (!id) {

      this.errorMessage =
        'Document type ID is missing.';

      return;
    }

    this.documentTypeId = Number(id);

    this.loadDocumentType();
  }


  loadDocumentType(): void {

    if (!this.documentTypeId) {
      return;
    }

    this.loading = true;

    this.errorMessage = '';

    this.service
      .getDocumentTypeById(
        this.documentTypeId
      )
      .subscribe({

        next: (response) => {

          this.documentType = response;

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load document type',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to load document type.';

          this.loading = false;
          this.cdr.detectChanges();
        }

      });
  }


  goBack(): void {

    this.router.navigate([
      '/staff/document-types'
    ]);
  }


  editDocumentType(): void {

    if (!this.documentTypeId) {
      return;
    }

    this.router.navigate([
      '/staff/document-types/edit',
      this.documentTypeId
    ]);
  }


  activateDocumentType(): void {

    if (!this.documentType) {
      return;
    }

    this.service
      .activateDocumentType(
        this.documentType.id
      )
      .subscribe({

        next: (response) => {

          this.documentType = response;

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


  deactivateDocumentType(): void {

    if (!this.documentType) {
      return;
    }

    const confirmed =
      confirm(
        `Are you sure you want to deactivate "${this.documentType.name}"?`
      );

    if (!confirmed) {
      return;
    }

    this.service
      .deactivateDocumentType(
        this.documentType.id
      )
      .subscribe({

        next: (response) => {

          this.documentType = response;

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
