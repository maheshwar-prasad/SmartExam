import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import {
  Syllabus
} from '../../models/syllabus.model';

import {
  SyllabusService
} from '../../services/syllabus.service';

@Component({
  selector: 'app-syllabus-list',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],

  templateUrl: './syllabus-list.html',
  styleUrl: './syllabus-list.scss'
})
export class SyllabusListComponent implements OnInit {

  private readonly syllabusService =
    inject(SyllabusService);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);


  // =========================================================
  // DATA
  // =========================================================

  allSyllabuses: Syllabus[] = [];

  syllabuses: Syllabus[] = [];

  curriculumOptions: {
    id: number;
    name: string;
  }[] = [];

  subjectOptions: {
    id: number;
    name: string;
  }[] = [];


  // =========================================================
  // FILTERS
  // =========================================================

  searchText = '';

  selectedCurriculumId: number | null = null;

  selectedSubjectId: number | null = null;

  statusFilter:
    | 'ALL'
    | 'ACTIVE'
    | 'INACTIVE' = 'ALL';


  // =========================================================
  // PAGINATION
  // =========================================================

  currentPage = 0;

  pageSize = 10;

  totalElements = 0;

  totalPages = 0;


  // =========================================================
  // STATE
  // =========================================================

  loading = false;

  errorMessage = '';

  successMessage = '';


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {
    this.loadSyllabuses();
  }


  // =========================================================
  // LOAD
  // =========================================================

  loadSyllabuses(): void {

    this.loading = true;

    this.errorMessage = '';

    this.syllabusService
      .getAll()
      .subscribe({

        next: (response: Syllabus[]) => {

          // The backend GET /api/v1/syllabuses endpoint must
          // return only the authenticated user's organization data.
          this.allSyllabuses =
            (response ?? [])
              .sort((a, b) =>
                Number(a.sequenceNo) -
                Number(b.sequenceNo)
              );

          this.buildFilterOptions();

          this.currentPage = 0;

          this.applyFilters();

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error: any) => {

          console.error(
            'Failed to load syllabuses:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Failed to load syllabuses.';

          this.cdr.detectChanges();
        }

      });
  }


  // =========================================================
  // BUILD FILTER OPTIONS
  // =========================================================

  private buildFilterOptions(): void {

    const curriculumMap =
      new Map<number, string>();

    const subjectMap =
      new Map<number, string>();

    this.allSyllabuses.forEach(item => {

      if (
        item.curriculumId &&
        item.curriculumName
      ) {
        curriculumMap.set(
          item.curriculumId,
          item.curriculumName
        );
      }

      if (
        item.subjectId &&
        item.subjectName
      ) {
        subjectMap.set(
          item.subjectId,
          item.subjectName
        );
      }

    });

    this.curriculumOptions =
      Array.from(curriculumMap.entries())
        .map(([id, name]) => ({
          id,
          name
        }))
        .sort((a, b) =>
          a.name.localeCompare(b.name)
        );

    this.subjectOptions =
      Array.from(subjectMap.entries())
        .map(([id, name]) => ({
          id,
          name
        }))
        .sort((a, b) =>
          a.name.localeCompare(b.name)
        );
  }


  // =========================================================
  // SEARCH
  // =========================================================

  onSearchInput(): void {

    this.currentPage = 0;

    this.applyFilters();
  }


  // =========================================================
  // CURRICULUM FILTER
  // =========================================================

  onCurriculumChange(): void {

    this.currentPage = 0;

    this.applyFilters();
  }


  // =========================================================
  // SUBJECT FILTER
  // =========================================================

  onSubjectChange(): void {

    this.currentPage = 0;

    this.applyFilters();
  }


  // =========================================================
  // STATUS FILTER
  // =========================================================

  onStatusChange(): void {

    this.currentPage = 0;

    this.applyFilters();
  }


  // =========================================================
  // APPLY FILTERS
  // =========================================================

  private applyFilters(): void {

    const search =
      this.searchText
        .trim()
        .toLowerCase();

    let filtered =
      [...this.allSyllabuses];


    // -------------------------------------------------------
    // SEARCH
    // -------------------------------------------------------

    if (search) {

      filtered =
        filtered.filter(item => {

          const title =
            item.title
              ?.toLowerCase() ?? '';

          const chapter =
            item.chapterName
              ?.toLowerCase() ?? '';

          const topic =
            item.topicName
              ?.toLowerCase() ?? '';

          const curriculum =
            item.curriculumName
              ?.toLowerCase() ?? '';

          const subject =
            item.subjectName
              ?.toLowerCase() ?? '';

          const subjectCode =
            item.subjectCode
              ?.toLowerCase() ?? '';

          return (
            title.includes(search) ||
            chapter.includes(search) ||
            topic.includes(search) ||
            curriculum.includes(search) ||
            subject.includes(search) ||
            subjectCode.includes(search)
          );
        });
    }


    // -------------------------------------------------------
    // CURRICULUM
    // -------------------------------------------------------

    if (this.selectedCurriculumId !== null) {

      filtered =
        filtered.filter(item =>
          Number(item.curriculumId) ===
          Number(this.selectedCurriculumId)
        );
    }


    // -------------------------------------------------------
    // SUBJECT
    // -------------------------------------------------------

    if (this.selectedSubjectId !== null) {

      filtered =
        filtered.filter(item =>
          Number(item.subjectId) ===
          Number(this.selectedSubjectId)
        );
    }


    // -------------------------------------------------------
    // STATUS
    // -------------------------------------------------------

    if (this.statusFilter === 'ACTIVE') {

      filtered =
        filtered.filter(item =>
          item.active === true
        );
    }

    if (this.statusFilter === 'INACTIVE') {

      filtered =
        filtered.filter(item =>
          item.active === false
        );
    }


    // -------------------------------------------------------
    // SORT
    // -------------------------------------------------------

    filtered.sort((a, b) =>
      Number(a.sequenceNo) -
      Number(b.sequenceNo)
    );


    // -------------------------------------------------------
    // PAGINATION
    // -------------------------------------------------------

    this.totalElements =
      filtered.length;

    this.totalPages =
      Math.ceil(
        this.totalElements /
        this.pageSize
      );

    if (
      this.totalPages > 0 &&
      this.currentPage >= this.totalPages
    ) {
      this.currentPage =
        this.totalPages - 1;
    }

    const start =
      this.currentPage *
      this.pageSize;

    const end =
      start +
      this.pageSize;

    this.syllabuses =
      filtered.slice(start, end);
  }


  // =========================================================
  // PAGINATION
  // =========================================================

  previousPage(): void {

    if (this.currentPage > 0) {

      this.currentPage--;

      this.applyFilters();
    }
  }


  nextPage(): void {

    if (
      this.currentPage <
      this.totalPages - 1
    ) {

      this.currentPage++;

      this.applyFilters();
    }
  }


  get startRecord(): number {

    if (this.totalElements === 0) {
      return 0;
    }

    return (
      this.currentPage *
      this.pageSize
    ) + 1;
  }


  get endRecord(): number {

    return Math.min(
      (
        this.currentPage *
        this.pageSize
      ) + this.pageSize,
      this.totalElements
    );
  }


  // =========================================================
  // NAVIGATION
  // =========================================================

  createSyllabus(): void {

    this.router.navigate([
      '/academics/syllabus/create'
    ]);
  }


  viewSyllabus(id: number): void {

    this.router.navigate([
      '/academics/syllabus/view',
      id
    ]);
  }


  editSyllabus(id: number): void {

    this.router.navigate([
      '/academics/syllabus/edit',
      id
    ]);
  }


  // =========================================================
  // ACTIVATE / DEACTIVATE
  // =========================================================

  toggleStatus(item: Syllabus): void {

    this.errorMessage = '';

    this.successMessage = '';

    const operation =
      item.active
        ? this.syllabusService.deactivate(item.id)
        : this.syllabusService.activate(item.id);

    operation.subscribe({

      next: () => {

        item.active =
          !item.active;

        this.successMessage =
          item.active
            ? 'Syllabus activated successfully.'
            : 'Syllabus deactivated successfully.';

        this.applyFilters();

        this.cdr.detectChanges();

        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 3000);
      },

      error: (error: any) => {

        console.error(
          'Failed to update syllabus status:',
          error
        );

        this.errorMessage =
          error?.error?.message ||
          'Failed to update syllabus status.';

        this.cdr.detectChanges();
      }

    });
  }


  // =========================================================
  // DELETE
  // =========================================================

  deleteSyllabus(item: Syllabus): void {

    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${item.title}"?`
      );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';

    this.successMessage = '';

    this.syllabusService
      .delete(item.id)
      .subscribe({

        next: () => {

          this.successMessage =
            'Syllabus deleted successfully.';

          this.loadSyllabuses();
        },

        error: (error: any) => {

          console.error(
            'Failed to delete syllabus:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Failed to delete syllabus.';

          this.cdr.detectChanges();
        }

      });
  }


  // =========================================================
  // CLEAR FILTERS
  // =========================================================

  clearFilters(): void {

    this.searchText = '';

    this.selectedCurriculumId = null;

    this.selectedSubjectId = null;

    this.statusFilter = 'ALL';

    this.currentPage = 0;

    this.applyFilters();
  }
}
