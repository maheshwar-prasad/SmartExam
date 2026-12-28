import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { Department } from './department.model';
import { DepartmentService } from './department.service';

import { Campus } from '../campus/campus.model';
import { CampusService } from '../campus/campus.service';

@Component({
  selector: 'app-department',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './department.html',
  styleUrl: './department.scss'
})
export class DepartmentComponent implements OnInit {

  private readonly departmentService =
    inject(DepartmentService);

  private readonly router =
    inject(Router);

  private readonly cdr =
        inject(ChangeDetectorRef);

  campuses: Campus[] = [];

  private readonly campusService =
    inject(CampusService);

  departments: Department[] = [];

  loading = false;
  errorMessage = '';
  searchTerm = '';
  statusFilter = 'ALL';
  campusFilter = 'ALL';

  ngOnInit(): void {
    this.loadDepartments();
    this.loadCampuses();
  }

  loadDepartments(): void {
    this.loading = true;
    this.errorMessage = '';

    console.log(
      'Calling departments API:',
      'GET /api/v1/departments'
    );

    this.departmentService.getDepartments()
      .subscribe({
        next: (response: Department[] | any) => {
          console.log(
            'Departments API response:',
            response
          );

          if (Array.isArray(response)) {
            this.departments = response;
          } else if (Array.isArray(response?.content)) {
            this.departments = response.content;
          } else if (Array.isArray(response?.data)) {
            this.departments = response.data;
          } else {
            console.warn(
              'Unexpected departments response format',
              response
            );

            this.departments = [];
          }

          this.loading = false;
           this.cdr.detectChanges();
        },

        error: (error) => {
          console.error(
            'Departments API failed:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Unable to load departments. Please try again.';

          this.loading = false;
         this.cdr.detectChanges();
        },

        complete: () => {
          console.log(
            'Departments API request completed'
          );
        }
      });
  }
    loadCampuses(): void {
      this.campusService.getCampuses()
        .subscribe({
          next: (response: Campus[]) => {
            this.campuses = response ?? [];
          },
          error: (error) => {
            console.error(
              'Failed to load campuses',
              error
            );
          }
        });
    }
  /* get filteredDepartments(): Department[] {
    const search =
      this.searchTerm.trim().toLowerCase();

    if (!search) {
      return this.departments;
    }

    return this.departments.filter((department) =>
      department.name.toLowerCase().includes(search) ||
      department.code.toLowerCase().includes(search) ||
      department.campusName
        ?.toLowerCase()
        .includes(search)
    );
  }
 */
  onSearch(value: string): void {
    this.searchTerm = value;
  }

  createDepartment(): void {
    this.router.navigate([
      '/institution/departments/create'
    ]);
  }

  editDepartment(id: number): void {
    this.router.navigate([
      '/institution/departments/edit',
      id
    ]);
  }

  toggleDepartment(
    department: Department
  ): void {

    const request$ = department.active
      ? this.departmentService
          .deactivateDepartment(department.id)
      : this.departmentService
          .activateDepartment(department.id);

    request$.subscribe({
      next: () => {
        department.active = !department.active;
      },
      error: (error) => {
        console.error(
          'Failed to update department status',
          error
        );
      }
    });
  }

  deleteDepartment(
    department: Department
  ): void {

    const confirmed = window.confirm(
      `Are you sure you want to delete ${department.name}?`
    );

    if (!confirmed) {
      return;
    }

    this.departmentService
      .deleteDepartment(department.id)
      .subscribe({
        next: () => {
          this.departments =
            this.departments.filter(
              item => item.id !== department.id
            );
        },
        error: (error) => {
          console.error(
            'Failed to delete department',
            error
          );
        }
      });
  }

  get filteredDepartments(): Department[] {
    const search = this.searchTerm
      .trim()
      .toLowerCase();

    return this.departments.filter((department) => {

      const matchesSearch =
        !search ||
        department.name.toLowerCase().includes(search) ||
        department.code.toLowerCase().includes(search) ||
        department.campusName
          ?.toLowerCase()
          .includes(search);

      const matchesStatus =
        this.statusFilter === 'ALL' ||
        (this.statusFilter === 'ACTIVE' && department.active) ||
        (this.statusFilter === 'INACTIVE' && !department.active);

      const matchesCampus =
        this.campusFilter === 'ALL' ||
        String(department.campusId) === this.campusFilter;

      return matchesSearch &&
        matchesStatus &&
        matchesCampus;
    });
  }
  onStatusChange(value: string): void {
    this.statusFilter = value;
  }

  onCampusChange(value: string): void {
    this.campusFilter = value;
  }

  refreshDepartments(): void {
    this.searchTerm = '';
    this.statusFilter = 'ALL';
    this.campusFilter = 'ALL';

    this.loadDepartments();
  }
}
