import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  Router
} from '@angular/router';

import { FormsModule } from '@angular/forms';

import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../../../core/auth/auth';

import {
  Section
} from '../../models/section.model';

import {
  SectionService
} from '../../services/section.service';


@Component({
  selector: 'app-section-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './section-list.html',
  styleUrl: './section-list.scss'
})
export class SectionListComponent implements OnInit {

  private readonly authService =
    inject(AuthService);

  private readonly sectionService =
    inject(SectionService);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // ============================================================
  // CONSTANTS
  // ============================================================

  organizationId: number | null = null;


  // ============================================================
  // DATA
  // ============================================================

  sections: Section[] = [];

  filteredSections: Section[] = [];

  displayedSections: Section[] = [];


  // ============================================================
  // STATE
  // ============================================================

  loading = false;

  errorMessage = '';

  searchText = '';

  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';


  // ============================================================
  // PAGINATION
  // ============================================================

  currentPage = 1;

  pageSize = 5;

  totalPages = 1;


  // ============================================================
  // INIT
  // ============================================================

  ngOnInit(): void {
    const organizationId = Number(
      this.authService.getUser()?.organizationId
    );

    if (!Number.isInteger(organizationId) || organizationId <= 0) {
      this.errorMessage =
        'Your organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = organizationId;
    this.loadSections();
  }


  // ============================================================
  // LOAD
  // ============================================================

  loadSections(): void {
    if (this.organizationId === null) {
      this.errorMessage =
        'Your organization information is missing. Please log in again.';
      return;
    }

    this.loading = true;

    this.errorMessage = '';


    this.sectionService
      .getSections()
      .subscribe({

        next: data => {

          this.sections = (data ?? []).filter(
            section =>
              Number(section.organizationId) === this.organizationId
          );

          this.applyFilters();

          this.loading = false;

          this.cdr.detectChanges();

        },

        error: error => {

          console.error(
            'Failed to load sections',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to load sections.';

          this.loading = false;

          this.sections = [];
          this.filteredSections = [];
          this.displayedSections = [];

          this.cdr.detectChanges();

        }

      });

  }


  // ============================================================
  // FILTER
  // ============================================================

  applyFilters(): void {

    const search =
      this.searchText
        .trim()
        .toLowerCase();


    this.filteredSections =
      this.sections.filter(section => {

        // ------------------------------------------------------
        // SEARCH
        // ------------------------------------------------------

        const matchesSearch =
          !search ||

          section.name
            ?.toLowerCase()
            .includes(search) ||

          section.code
            ?.toLowerCase()
            .includes(search) ||

          section.classRoomName
            ?.toLowerCase()
            .includes(search) ||

          section.academicSessionName
            ?.toLowerCase()
            .includes(search);


        // ------------------------------------------------------
        // STATUS
        // ------------------------------------------------------

        const matchesStatus =
          this.statusFilter === 'ALL' ||

          (
            this.statusFilter === 'ACTIVE' &&
            section.active === true
          ) ||

          (
            this.statusFilter === 'INACTIVE' &&
            section.active === false
          );


        return (
          matchesSearch &&
          matchesStatus
        );

      });


    this.currentPage = 1;

    this.updatePagination();

  }


  // ============================================================
  // PAGINATION
  // ============================================================

  updatePagination(): void {

    this.totalPages =
      Math.max(
        1,
        Math.ceil(
          this.filteredSections.length /
          this.pageSize
        )
      );


    if (
      this.currentPage >
      this.totalPages
    ) {

      this.currentPage =
        this.totalPages;

    }


    const startIndex =
      (this.currentPage - 1) *
      this.pageSize;


    const endIndex =
      startIndex +
      this.pageSize;


    this.displayedSections =
      this.filteredSections.slice(
        startIndex,
        endIndex
      );

  }


  // ============================================================
  // PAGE CHANGE
  // ============================================================

  goToPage(page: number): void {

    if (
      page < 1 ||
      page > this.totalPages ||
      page === this.currentPage
    ) {

      return;

    }


    this.currentPage = page;

    this.updatePagination();

  }


  previousPage(): void {

    this.goToPage(
      this.currentPage - 1
    );

  }


  nextPage(): void {

    this.goToPage(
      this.currentPage + 1
    );

  }


  // ============================================================
  // PAGE NUMBERS
  // ============================================================

  get pageNumbers(): number[] {

    return Array.from(
      {
        length: this.totalPages
      },
      (_, index) => index + 1
    );

  }


  // ============================================================
  // DISPLAY RANGE
  // ============================================================

  get displayedStartIndex(): number {

    if (
      this.filteredSections.length === 0
    ) {

      return 0;

    }

    return (
      (this.currentPage - 1) *
      this.pageSize
    ) + 1;

  }


  get displayedEndIndex(): number {

    return Math.min(
      this.currentPage *
      this.pageSize,
      this.filteredSections.length
    );

  }


  // ============================================================
  // CREATE
  // ============================================================

  createSection(): void {

    this.router.navigate([
      '/academics/sections/create'
    ]);

  }


  // ============================================================
  // VIEW
  // ============================================================

  viewSection(
    section: Section
  ): void {

    this.router.navigate([
      '/academics/sections/view',
      section.id
    ]);

  }


  // ============================================================
  // EDIT
  // ============================================================

  editSection(
    section: Section
  ): void {

    this.router.navigate([
      '/academics/sections/edit',
      section.id
    ]);

  }


  // ============================================================
  // ACTIVATE / DEACTIVATE
  // ============================================================

  toggleStatus(
    section: Section
  ): void {

    if (section.active) {

      this.deactivateSection(section);

    } else {

      this.activateSection(section);

    }

  }


  private activateSection(
    section: Section
  ): void {

    this.sectionService
      .activateSection(section.id)
      .subscribe({

        next: updated => {

          section.active =
            updated.active;

          this.applyFilters();

          this.cdr.detectChanges();

        },

        error: error => {

          console.error(
            'Failed to activate section',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to activate section.';

          this.cdr.detectChanges();

        }

      });

  }


  private deactivateSection(
    section: Section
  ): void {

    this.sectionService
      .deactivateSection(section.id)
      .subscribe({

        next: updated => {

          section.active =
            updated.active;

          this.applyFilters();

          this.cdr.detectChanges();

        },

        error: error => {

          console.error(
            'Failed to deactivate section',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to deactivate section.';

          this.cdr.detectChanges();

        }

      });

  }


  // ============================================================
  // REFRESH
  // ============================================================

  refresh(): void {

    this.searchText = '';

    this.statusFilter = 'ALL';

    this.currentPage = 1;

    this.loadSections();

  }

}
