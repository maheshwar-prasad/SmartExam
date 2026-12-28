import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  FormsModule
} from '@angular/forms';

import {
  Router
} from '@angular/router';

import {
  Program,
  ProgramType
} from './models/program.model';

import {
  ProgramService
} from './services/program.service';

@Component({
  selector: 'app-program',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './program.html',
  styleUrl: './program.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProgramComponent implements OnInit {

  private readonly router = inject(Router);

  private readonly programService =
    inject(ProgramService);

  private readonly cdr = inject(ChangeDetectorRef);

  programs: Program[] = [];

  private allPrograms: Program[] = [];

  loading = false;

  errorMessage = '';

  searchText = '';

  selectedType: ProgramType | '' = '';

  selectedStatus: 'ACTIVE' | 'INACTIVE' | '' = '';

  currentPage = 0;

  pageSize = 10;

  totalElements = 0;

  totalPages = 0;

  sortBy = 'name';

  direction: 'asc' | 'desc' = 'asc';

  readonly programTypes: {
    label: string;
    value: ProgramType;
  }[] = [
    {
      label: 'Undergraduate',
      value: 'UNDERGRADUATE'
    },
    {
      label: 'Postgraduate',
      value: 'POSTGRADUATE'
    },
    {
      label: 'Diploma',
      value: 'DIPLOMA'
    },
    {
      label: 'Certificate',
      value: 'CERTIFICATE'
    },
    {
      label: 'PhD',
      value: 'PHD'
    },
    {
      label: 'Other',
      value: 'OTHER'
    }
  ];

  ngOnInit(): void {
    this.loadPrograms();
  }

  addProgram(): void {
    this.router.navigate([
      '/institution/programs/create'
    ]);
  }

  viewProgram(program: Program): void {
    this.router.navigate([
      '/institution/programs/view',
      program.id
    ]);
  }

  editProgram(program: Program): void {
    this.router.navigate([
      '/institution/programs/edit',
      program.id
    ]);
  }

  changeSort(field: string): void {
    if (this.sortBy === field) {
      this.direction =
        this.direction === 'asc'
          ? 'desc'
          : 'asc';
    } else {
      this.sortBy = field;
      this.direction = 'asc';
    }

    this.applyFiltersAndSort();
  }

  onSearchChange(): void {
    this.currentPage = 0;

    this.applyFiltersAndSort();
  }

  onTypeChange(): void {
    this.currentPage = 0;

    this.applyFiltersAndSort();
  }

  onStatusChange(): void {
    this.currentPage = 0;

    this.applyFiltersAndSort();
  }

  clearFilters(): void {
    this.searchText = '';

    this.selectedType = '';

    this.selectedStatus = '';

    this.sortBy = 'name';

    this.direction = 'asc';

    this.currentPage = 0;

    this.applyFiltersAndSort();
  }

  deleteProgram(program: Program): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${program.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.loading = true;

    this.errorMessage = '';

    this.programService
      .deleteProgram(
        program.id,
        this.getOrganizationId()
      )
      .subscribe({
        next: () => {
          this.loadPrograms();
        },
        error: error => {
          console.error(
            'Failed to delete program',
            error
          );

          this.errorMessage =
            'Unable to delete program. Please try again.';

          this.loading = false;
        }
      });
  }

  loadPrograms(): void {
    this.loading = true;

    this.errorMessage = '';

    /*
     * For temporary frontend filtering, do not send
     * search/type/status to the backend.
     *
     * Load the organization records first, then filter
     * them locally.
     */
    this.programService
      .getPrograms({
        organizationId: this.getOrganizationId(),
        page: 0,
        size: 1000,
        sortBy: 'name',
        direction: 'asc'
      })
      .subscribe({
        next: response => {
          this.allPrograms =
            response.content ?? [];

          this.applyFiltersAndSort();

          this.loading = false;
           this.cdr.detectChanges();
        },
        error: error => {
          console.error(
            'Failed to load programs',
            error
          );

          this.errorMessage =
            'Unable to load programs. Please try again.';

          this.programs = [];

          this.allPrograms = [];

          this.totalElements = 0;

          this.totalPages = 0;

          this.loading = false;
        }
      });
  }

  private applyFiltersAndSort(): void {
    let filteredPrograms = [
      ...this.allPrograms
    ];

    const search =
      this.searchText
        .trim()
        .toLowerCase();

    if (search) {
      filteredPrograms =
        filteredPrograms.filter(program =>
          program.name
            ?.toLowerCase()
            .includes(search) ||
          program.code
            ?.toLowerCase()
            .includes(search) ||
          program.description
            ?.toLowerCase()
            .includes(search)
        );
    }

    if (this.selectedType) {
      filteredPrograms =
        filteredPrograms.filter(program =>
          program.programType === this.selectedType
        );
    }

    if (this.selectedStatus === 'ACTIVE') {
      filteredPrograms =
        filteredPrograms.filter(program =>
          program.active === true
        );
    }

    if (this.selectedStatus === 'INACTIVE') {
      filteredPrograms =
        filteredPrograms.filter(program =>
          program.active === false
        );
    }

    filteredPrograms.sort((first, second) => {
      const firstValue =
        this.getSortValue(first);

      const secondValue =
        this.getSortValue(second);

      const comparison =
        firstValue.localeCompare(
          secondValue,
          undefined,
          {
            sensitivity: 'base'
          }
        );

      return this.direction === 'asc'
        ? comparison
        : -comparison;
    });

    this.totalElements =
      filteredPrograms.length;

    this.totalPages =
      Math.max(
        1,
        Math.ceil(
          this.totalElements / this.pageSize
        )
      );

    if (
      this.currentPage >= this.totalPages
    ) {
      this.currentPage =
        this.totalPages - 1;
    }

    const startIndex =
      this.currentPage * this.pageSize;

    const endIndex =
      startIndex + this.pageSize;

    this.programs =
      filteredPrograms.slice(
        startIndex,
        endIndex
      );
  }

  private getSortValue(
    program: Program
  ): string {
    if (this.sortBy === 'code') {
      return program.code ?? '';
    }

    if (this.sortBy === 'programType') {
      return program.programType ?? '';
    }

    return program.name ?? '';
  }

  private getOrganizationId(): number {
    return Number(
      localStorage.getItem('organizationId') ?? 1
    );
  }

  getProgramTypeLabel(
    type: string | null | undefined
  ): string {
    if (!type) {
      return '-';
    }

    const typeMap: Record<string, string> = {
      UNDERGRADUATE: 'Undergraduate',
      POSTGRADUATE: 'Postgraduate',
      DIPLOMA: 'Diploma',
      CERTIFICATE: 'Certificate',
      PHD: 'PhD',
      OTHER: 'Other'
    };

    return typeMap[type] ?? type;
  }

  getDurationLabel(
    program: Program
  ): string {
    if (
      program.duration === null ||
      program.duration === undefined ||
      !program.durationUnit
    ) {
      return '-';
    }

    const unitMap: Record<string, string> = {
      MONTHS: 'Month',
      YEARS: 'Year',
      SEMESTERS: 'Semester'
    };

    const unit =
      unitMap[program.durationUnit] ??
      program.durationUnit;

    const pluralUnit =
      program.duration === 1
        ? unit
        : `${unit}s`;

    return `${program.duration} ${pluralUnit}`;
  }

  getStartRecord(): number {
    if (this.totalElements === 0) {
      return 0;
    }

    return (
      this.currentPage * this.pageSize
    ) + 1;
  }

  getEndRecord(): number {
    return Math.min(
      (
        this.currentPage + 1
      ) * this.pageSize,
      this.totalElements
    );
  }

  goToPreviousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;

      this.applyFiltersAndSort();
    }
  }

  goToNextPage(): void {
    if (
      this.currentPage <
      this.totalPages - 1
    ) {
      this.currentPage++;

      this.applyFiltersAndSort();
    }
  }
}
