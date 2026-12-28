import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  OnDestroy
} from '@angular/core';
import {
  Subject,
  debounceTime,
  distinctUntilChanged,
  takeUntil
} from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { TeacherService } from '../../services/teacher.service';
import {
  Teacher,
  PageResponse
} from '../../models/teacher.model';

import { environment } from '../../../../../../environments/environment';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-teacher-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
     MatIconModule
  ],
  templateUrl: './teacher-list.html',
  styleUrl: './teacher-list.scss'
})
export class TeacherListComponent implements OnInit ,OnDestroy {

  private readonly teacherService = inject(TeacherService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  private readonly destroy$ = new Subject<void>();

  readonly organizationId = 1;

  teachers: Teacher[] = [];

  loading = false;
  errorMessage = '';

  searchTerm = '';
  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';

  currentPage = 0;
  pageSize = 10;

  totalElements = 0;
  totalPages = 0;
  allTeachers: Teacher[] = [];

  constructor() {}

  // ============================================================
  // INITIAL LOAD
  // ============================================================

  ngOnInit(): void {
    this.loadTeachers();
  }
  onSearchInput(): void {

    const keyword = this.searchTerm
      .trim()
      .toLowerCase();

    if (!keyword) {

      this.teachers = [...this.allTeachers];

      this.totalElements = this.teachers.length;

      return;
    }

    this.teachers = this.allTeachers.filter(teacher => {

      const employeeCode =
        teacher.employeeCode?.toLowerCase() ?? '';

      const firstName =
        teacher.firstName?.toLowerCase() ?? '';

      const lastName =
        teacher.lastName?.toLowerCase() ?? '';

      const fullName =
        `${firstName} ${lastName}`;

      const email =
        teacher.email?.toLowerCase() ?? '';

      return (
        employeeCode.includes(keyword) ||
        firstName.includes(keyword) ||
        lastName.includes(keyword) ||
        fullName.includes(keyword) ||
        email.includes(keyword)
      );
    });

    this.totalElements = this.teachers.length;
  }
  // ============================================================
  // STATUS FILTER
  // ============================================================

  onStatusChange(): void {

    const keyword = this.searchTerm
      .trim()
      .toLowerCase();

    this.teachers = this.allTeachers.filter(teacher => {

      const matchesSearch =
        !keyword ||
        teacher.employeeCode?.toLowerCase().includes(keyword) ||
        teacher.firstName?.toLowerCase().includes(keyword) ||
        teacher.lastName?.toLowerCase().includes(keyword) ||
        `${teacher.firstName} ${teacher.lastName}`
          .toLowerCase()
          .includes(keyword) ||
        teacher.email?.toLowerCase().includes(keyword);

      const matchesStatus =
        this.statusFilter === 'ALL' ||
        (this.statusFilter === 'ACTIVE' && teacher.active) ||
        (this.statusFilter === 'INACTIVE' && !teacher.active);

      return matchesSearch && matchesStatus;
    });

    this.totalElements = this.teachers.length;
  }
  ngOnDestroy(): void {

    this.destroy$.next();

    this.destroy$.complete();
  }
  // ============================================================
  // LOAD TEACHERS
  // ============================================================

  loadTeachers(): void {

    this.loading = true;
    this.errorMessage = '';

    this.teacherService.getTeachers().subscribe({

      next: (response) => {

        this.allTeachers = response ?? [];

        this.teachers = [...this.allTeachers];

        this.totalElements = this.teachers.length;

        this.totalPages = 1;

        this.currentPage = 0;

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Failed to load teachers:', error);

        this.allTeachers = [];
        this.teachers = [];

        this.totalElements = 0;
        this.totalPages = 0;

        this.loading = false;
        this.cdr.detectChanges();
        this.errorMessage =
          error?.error?.message ||
          'Failed to load teachers.';
      }
    });
  }

  // ============================================================
  // STATUS FILTER
  // ============================================================

  search(): void {

    this.loading = true;
    this.errorMessage = '';

    const keyword = this.searchTerm.trim();

    this.teacherService.searchTeachers({
      keyword: keyword || undefined,
      organizationId: this.organizationId,
      active:
        this.statusFilter === 'ALL'
          ? undefined
          : this.statusFilter === 'ACTIVE',
      page: 0,
      size: this.pageSize,
      sortBy: 'id',
      direction: 'DESC'
    }).subscribe({

      next: (response) => {

        this.teachers = response.content ?? [];

        this.totalElements = response.totalElements ?? 0;
        this.totalPages = response.totalPages ?? 0;
        this.currentPage = response.number ?? 0;

        this.loading = false;
      },

      error: (error) => {

        console.error('Teacher search failed:', error);

        this.teachers = [];

        this.totalElements = 0;
        this.totalPages = 0;

        this.loading = false;

        this.errorMessage =
          error?.error?.message ||
          'Failed to search teachers.';
      }

    });
  }


  // ============================================================
  // REFRESH
  // ============================================================

  refresh(): void {

    this.searchTerm = '';
    this.statusFilter = 'ALL';
    this.currentPage = 0;

    this.loadTeachers();
  }

  // ============================================================
  // CREATE
  // ============================================================

  createTeacher(): void {
    this.router.navigate(['/staff/teachers/create']);
  }

  // ============================================================
  // VIEW
  // ============================================================

  viewTeacher(id: number): void {
    this.router.navigate([
      '/staff/teachers/view',
      id
    ]);
  }

  // ============================================================
  // EDIT
  // ============================================================

  editTeacher(id: number): void {
    this.router.navigate([
      '/staff/teachers/edit',
      id
    ]);
  }

  // ============================================================
  // ACTIVATE / DEACTIVATE
  // ============================================================

  toggleStatus(teacher: Teacher): void {

    const action = teacher.active
      ? this.teacherService.deactivateTeacher(teacher.id)
      : this.teacherService.activateTeacher(teacher.id);

    action.subscribe({

      next: () => {
        this.loadTeachers();
      },

      error: (error) => {

        console.error(
          'Failed to change teacher status:',
          error
        );

        this.errorMessage =
          error?.error?.message ??
          'Failed to update teacher status.';

        this.cdr.detectChanges();
      }
    });
  }

  // ============================================================
  // DELETE
  // ============================================================

  deleteTeacher(teacher: Teacher): void {

    const confirmed = window.confirm(
      `Are you sure you want to delete teacher "${this.getFullName(teacher)}"?`
    );

    if (!confirmed) {
      return;
    }

    this.teacherService
      .deleteTeacher(teacher.id)
      .subscribe({

        next: () => {
          this.loadTeachers();
        },

        error: (error) => {

          console.error(
            'Failed to delete teacher:',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to delete teacher.';

          this.cdr.detectChanges();
        }
      });
  }

  // ============================================================
  // PAGINATION
  // ============================================================

  previousPage(): void {

    if (this.currentPage <= 0) {
      return;
    }

    this.currentPage--;
    this.search();
  }

  nextPage(): void {

    if (this.currentPage >= this.totalPages - 1) {
      return;
    }

    this.currentPage++;
    this.search();
  }

  // ============================================================
  // HELPERS
  // ============================================================

  getFullName(teacher: Teacher): string {

    return `${teacher.firstName ?? ''} ${teacher.lastName ?? ''}`
      .trim();
  }

  getGenderLabel(gender: string | undefined): string {

    if (!gender) {
      return '-';
    }

    return gender.charAt(0) +
      gender.slice(1).toLowerCase();
  }

  getStatusLabel(active: boolean): string {
    return active ? 'Active' : 'Inactive';
  }

  getPhotoUrl(photoUrl?: string): string {
    if (!photoUrl) {
      return '';
    }
    if (
      photoUrl.startsWith('http://') ||
      photoUrl.startsWith('https://')
    ) {
      return photoUrl;
    }
    return `${environment.apiUrl}${photoUrl}`;
  }
}
