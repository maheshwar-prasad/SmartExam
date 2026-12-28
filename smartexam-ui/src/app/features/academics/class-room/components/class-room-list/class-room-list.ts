import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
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
  MatIconModule
} from '@angular/material/icon';

import {
  ClassRoom
} from '../../models/class-room.model';

import {
  ClassRoomService
} from '../../services/class-room.service';

import { AuthService } from '../../../../../core/auth/auth';


@Component({
  selector: 'app-class-room-list',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],

  templateUrl:
    './class-room-list.html',

  styleUrl:
    './class-room-list.scss'
})
export class ClassRoomListComponent
  implements OnInit {


  private readonly classRoomService =
    inject(ClassRoomService);

  private readonly router =
    inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly authService = inject(AuthService);


  // =========================================================
  // CONSTANTS
  // =========================================================

  private get organizationId(): number {
    const id = this.authService.getUser()?.organizationId;
    const organizationId = Number(id);

    return Number.isInteger(organizationId) && organizationId > 0
      ? organizationId
      : 0;
  }


  // =========================================================
  // DATA
  // =========================================================

  classRooms: ClassRoom[] = [];

  filteredClassRooms: ClassRoom[] = [];

  displayedClassRooms: ClassRoom[] = [];


  // =========================================================
  // SEARCH
  // =========================================================

  searchText = '';

  statusFilter:
    'ALL' |
    'ACTIVE' |
    'INACTIVE' = 'ALL';


  // =========================================================
  // PAGINATION
  // =========================================================

  currentPage = 1;

  pageSize = 5;


  // =========================================================
  // STATE
  // =========================================================

  loading = false;

  errorMessage = '';


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    this.loadClassRooms();

  }


  // =========================================================
  // LOAD
  // =========================================================

  loadClassRooms(): void {

    this.loading = true;

    this.errorMessage = '';

    if (!this.organizationId) {
      this.loading = false;
      this.errorMessage = 'Organization information is missing. Please log in again.';
      this.classRooms = [];
      this.applyFilters();
      this.cdr.detectChanges();
      return;
    }

    this.classRoomService
      .getClassRooms()
      .subscribe({

        next: (response) => {

          this.classRooms =
            (response ?? [])
              .filter(classRoom =>
                Number(
                  classRoom.organizationId
                ) === this.organizationId
              )
              .sort((a, b) => {

                const orderA =
                  Number(a.displayOrder ?? 999999);

                const orderB =
                  Number(b.displayOrder ?? 999999);

                if (orderA !== orderB) {
                  return orderA - orderB;
                }

                return a.name
                  .localeCompare(b.name);
              });

          this.applyFilters();

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load class rooms:',
            error
          );

          this.loading = false;
          this.cdr.detectChanges();
          this.errorMessage =
            error?.error?.message ??
            'Unable to load classes.';

        }

      });

  }


  // =========================================================
  // FILTER
  // =========================================================

  applyFilters(): void {

    const keyword =
      this.searchText
        .trim()
        .toLowerCase();

    this.filteredClassRooms =
      this.classRooms.filter(classRoom => {

        const matchesSearch =
          !keyword ||
          classRoom.name
            ?.toLowerCase()
            .includes(keyword) ||
          classRoom.code
            ?.toLowerCase()
            .includes(keyword) ||
          classRoom.academicSessionName
            ?.toLowerCase()
            .includes(keyword);

        const matchesStatus =
          this.statusFilter === 'ALL' ||
          (
            this.statusFilter === 'ACTIVE' &&
            classRoom.active
          ) ||
          (
            this.statusFilter === 'INACTIVE' &&
            !classRoom.active
          );

        return (
          matchesSearch &&
          matchesStatus
        );
      });

    this.currentPage = 1;

    this.updateDisplayedClassRooms();

  }


  // =========================================================
  // PAGINATION
  // =========================================================

  updateDisplayedClassRooms(): void {

    const start =
      (this.currentPage - 1) *
      this.pageSize;

    const end =
      start + this.pageSize;

    this.displayedClassRooms =
      this.filteredClassRooms.slice(
        start,
        end
      );
  }


  get totalPages(): number {

    return Math.max(
      1,
      Math.ceil(
        this.filteredClassRooms.length /
        this.pageSize
      )
    );
  }


  get pageNumbers(): number[] {

    return Array.from(
      {
        length: this.totalPages
      },
      (_, index) => index + 1
    );

  }


  goToPage(
    page: number
  ): void {

    if (
      page < 1 ||
      page > this.totalPages
    ) {
      return;
    }

    this.currentPage = page;

    this.updateDisplayedClassRooms();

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
    get displayedEndIndex(): number {
      return Math.min(
        this.currentPage * this.pageSize,
        this.filteredClassRooms.length
      );

    }

  // =========================================================
  // ACTIONS
  // =========================================================

  viewClassRoom(
    id: number
  ): void {

    this.router.navigate([
      '/academics/classes/view',
      id
    ]);

  }


  editClassRoom(
    id: number
  ): void {

    this.router.navigate([
      '/academics/classes/edit',
      id
    ]);

  }


  createClassRoom(): void {

    this.router.navigate([
      '/academics/classes/create'
    ]);

  }


  // =========================================================
  // ACTIVATE / DEACTIVATE
  // =========================================================

  toggleStatus(
    classRoom: ClassRoom
  ): void {

    if (!classRoom.id) {
      return;
    }

    const action$ =
      classRoom.active
        ? this.classRoomService
            .deactivateClassRoom(
              classRoom.id
            )
        : this.classRoomService
            .activateClassRoom(
              classRoom.id
            );

    this.loading = true;

    action$.subscribe({

      next: () => {

        classRoom.active =
          !classRoom.active;

        this.loading = false;

        this.applyFilters();
        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error(
          'Failed to update class status:',
          error
        );

        this.loading = false;
        this.cdr.detectChanges();
        this.errorMessage =
          error?.error?.message ??
          'Unable to update class status.';

      }

    });

  }


  // =========================================================
  // DELETE
  // =========================================================

  deleteClassRoom(
    classRoom: ClassRoom
  ): void {

    if (!classRoom.id) {
      return;
    }

    const confirmed =
      window.confirm(
        `Delete "${classRoom.name}"?`
      );

    if (!confirmed) {
      return;
    }

    this.loading = true;

    this.classRoomService
      .deleteClassRoom(
        classRoom.id
      )
      .subscribe({

        next: () => {

          this.loading = false;

          this.loadClassRooms();

        },

        error: (error) => {

          console.error(
            'Failed to delete class room:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to delete class.';

        }

      });

  }

   // =========================================================
    // REFRESH
    // =========================================================

    refresh(): void {

      this.searchText = '';

      this.statusFilter = 'ALL';

      this.currentPage = 0;

      this.loadClassRooms();
      this.cdr.detectChanges();
    }

}
