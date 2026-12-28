
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  OnDestroy,
  inject
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  Router
} from '@angular/router';

import {
  FormControl,
  ReactiveFormsModule
} from '@angular/forms';

import {
  Subject,
  debounceTime,
  distinctUntilChanged,
  takeUntil
} from 'rxjs';

import {
  HttpErrorResponse
} from '@angular/common/http';

import {
  Campus,
  PageResponse
} from './campus.model';

import {
  CampusService
} from './campus.service';


@Component({
  selector: 'app-campus',

  standalone: true,

  imports: [
    CommonModule,
    ReactiveFormsModule
  ],

  templateUrl: './campus.html',

  styleUrls: ['./campus.scss']
})
export class CampusComponent
  implements OnInit, OnDestroy {


  // =========================================================
  // DEPENDENCIES
  // =========================================================

  private readonly router =
    inject(Router);

  private readonly campusService =
    inject(CampusService);
 private readonly cdr =
    inject(ChangeDetectorRef);

  // =========================================================
  // DESTROY SUBJECT
  // =========================================================

  private readonly destroy$ =
    new Subject<void>();


  // =========================================================
  // STATE
  // =========================================================

  campuses: Campus[] = [];

  filteredCampuses: Campus[] = [];

  loading = false;

  errorMessage = '';

  searchControl =
    new FormControl('', {
      nonNullable: true
    });


  // =========================================================
  // PAGINATION
  // =========================================================

  currentPage = 0;

  pageSize = 20;

  totalElements = 0;

  totalPages = 0;


  // =========================================================
  // LIFECYCLE
  // =========================================================

  ngOnInit(): void {

    console.log(
      'CampusComponent initialized'
    );

    this.setupSearch();

    this.loadCampuses();

  }


  ngOnDestroy(): void {

    this.destroy$.next();

    this.destroy$.complete();

  }


  // =========================================================
  // CREATE CAMPUS
  // =========================================================

  createCampus(): void {

    this.router.navigate([
      '/institution/campuses/create'
    ]);

  }


  // =========================================================
  // LOAD CAMPUSES
  // =========================================================

  loadCampuses(): void {

    console.log('Loading campuses...');

    this.loading = true;

    this.errorMessage = '';

    this.campusService
      .getCampuses()
      .subscribe({

        next: (response: Campus[]) => {

          console.log(
            'Campus API Response:',
            response
          );

          this.campuses = response;

          this.filteredCampuses = [
            ...response
          ];

          this.totalElements =
            response.length;

          this.totalPages =
            response.length > 0 ? 1 : 0;

          console.log(
            'Campuses loaded:',
            this.campuses.length
          );

          // IMPORTANT
          this.loading = false;
           this.cdr.detectChanges();

        },

        error: (error: HttpErrorResponse) => {

          console.error(
            'Campus Load Error:',
            error
          );

          this.errorMessage =
            'Unable to load campuses. Please try again.';

          this.loading = false;

        }

      });

  }


  // =========================================================
  // HANDLE API RESPONSE
  // Supports:
  //
  // 1. Direct array
  //
  // [
  //   { id: 1, name: 'Main Campus' }
  // ]
  //
  // 2. Spring Page
  //
  // {
  //   content: [],
  //   totalElements: 3,
  //   totalPages: 1
  // }
  // =========================================================

  private handleCampusResponse(
    response: PageResponse<Campus> | Campus[]
  ): void {

    if (Array.isArray(response)) {

      this.campuses = response;

      this.totalElements =
        response.length;

      this.totalPages =
        response.length > 0
          ? 1
          : 0;

    } else {

      this.campuses =
        response.content ?? [];

      this.totalElements =
        response.totalElements ??
        this.campuses.length;

      this.totalPages =
        response.totalPages ??
        (
          this.campuses.length > 0
            ? 1
            : 0
        );

    }

    this.applySearch();

  }


  // =========================================================
  // SEARCH SETUP
  // =========================================================

  private setupSearch(): void {

    this.searchControl.valueChanges
      .pipe(

        debounceTime(300),

        distinctUntilChanged(),

        takeUntil(this.destroy$)

      )
      .subscribe(() => {

        this.applySearch();

      });

  }


  // =========================================================
  // SEARCH
  // =========================================================

  applySearch(): void {

    const searchTerm =
      this.searchControl.value
        .trim()
        .toLowerCase();

    if (!searchTerm) {

      this.filteredCampuses =
        [...this.campuses];

      return;

    }

    this.filteredCampuses =
      this.campuses.filter(
        (campus: Campus) => {

          const name =
            campus.name?.toLowerCase() ?? '';

          const code =
            campus.code?.toLowerCase() ?? '';

          const city =
            campus.city?.toLowerCase() ?? '';

          const contact =
            campus.contactNumber?.toLowerCase() ?? '';

          return (
            name.includes(searchTerm) ||
            code.includes(searchTerm) ||
            city.includes(searchTerm) ||
            contact.includes(searchTerm)
          );

        }
      );

  }


  // =========================================================
  // EDIT CAMPUS
  // =========================================================

  editCampus(id: number): void {

    this.router.navigate([
      '/institution/campuses/edit',
      id
    ]);

  }


  // =========================================================
  // VIEW CAMPUS
  // =========================================================

  viewCampus(id: number): void {

    this.router.navigate([
      '/institution/campuses',
      id
    ]);

  }


  // =========================================================
  // DELETE CAMPUS
  // =========================================================

  deleteCampus(id: number): void {

    const confirmed =
      window.confirm(
        'Are you sure you want to delete this campus?'
      );

    if (!confirmed) {

      return;

    }

    this.loading = true;

    this.errorMessage = '';

    this.campusService
      .deleteCampus(id)
      .subscribe({

        next: () => {

          console.log(
            'Campus deleted successfully'
          );

          this.loadCampuses();

        },

        error: (
          error: HttpErrorResponse
        ) => {

          console.error(
            'Campus Delete Error:',
            error
          );

          this.errorMessage =
            'Unable to delete campus. Please try again.';

          this.loading = false;

        }

      });

  }


  // =========================================================
  // ACTIVATE CAMPUS
  // =========================================================

  activateCampus(id: number): void {

    this.campusService
      .activateCampus(id)
      .subscribe({

        next: () => {

          this.loadCampuses();

        },

        error: (
          error: HttpErrorResponse
        ) => {

          console.error(
            'Campus Activate Error:',
            error
          );

          this.errorMessage =
            'Unable to activate campus.';

        }

      });

  }


  // =========================================================
  // DEACTIVATE CAMPUS
  // =========================================================

  deactivateCampus(id: number): void {

    this.campusService
      .deactivateCampus(id)
      .subscribe({

        next: () => {

          this.loadCampuses();

        },

        error: (
          error: HttpErrorResponse
        ) => {

          console.error(
            'Campus Deactivate Error:',
            error
          );

          this.errorMessage =
            'Unable to deactivate campus.';

        }

      });

  }


  // =========================================================
  // REFRESH
  // =========================================================

  refreshCampuses(): void {

    this.loadCampuses();

  }


  // =========================================================
  // PAGINATION
  // =========================================================

  goToPage(page: number): void {

    if (
      page < 0 ||
      page >= this.totalPages
    ) {

      return;

    }

    this.currentPage = page;

    this.loadCampuses();

  }


  nextPage(): void {

    this.goToPage(
      this.currentPage + 1
    );

  }


  previousPage(): void {

    this.goToPage(
      this.currentPage - 1
    );

  }


  // =========================================================
  // TRACK BY
  // =========================================================

  trackByCampusId(
    index: number,
    campus: Campus
  ): number {

    return campus.id;

  }

}
