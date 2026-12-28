import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit,ChangeDetectorRef, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { StaffResponse } from '../../models/staff.model';
import { StaffService } from '../../services/staff.service';

@Component({
  selector: 'app-staff-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './staff-view.html',
  styleUrls: ['./staff-view.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StaffViewComponent implements OnInit {

  staff: StaffResponse | null = null;

  loading = false;
  errorMessage = '';
  private readonly cdr = inject(ChangeDetectorRef);
  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly staffService: StaffService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMessage = 'Staff ID is missing.';
      return;
    }
    this.loadStaff(Number(id));
  }

  private loadStaff(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.staffService.getStaffById(id).subscribe({
      next: (response) => {
        console.log('STAFF VIEW RESPONSE:', response);
        this.staff = response;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Failed to load staff:', error);
        this.loading = false;
        this.cdr.detectChanges();
        this.errorMessage =
          error?.error?.message ||
          'Unable to load staff information.';
      }
    });
  }

  getPhotoUrl(): string | null {
    if (!this.staff?.profilePhotoUrl) {
      return null;
    }
    if (this.staff.profilePhotoUrl.startsWith('http')) {
      return this.staff.profilePhotoUrl;
    }
    return `http://localhost:8080${this.staff.profilePhotoUrl}`;
  }

  getFullName(): string {
    if (!this.staff) {
      return '';
    }

    return (
      this.staff.fullName ||
      [
        this.staff.firstName,
        this.staff.middleName,
        this.staff.lastName
      ]
        .filter(Boolean)
        .join(' ')
    );
  }

  getStaffTypeLabel(type?: string): string {
    if (!type) {
      return '-';
    }

    return type
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, char => char.toUpperCase());
  }

  getEmploymentTypeLabel(type?: string): string {
    if (!type) {
      return '-';
    }

    return type
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, char => char.toUpperCase());
  }

  getStatusClass(status?: string): string {
    switch (status) {
      case 'ACTIVE':
        return 'status-active';

      case 'INACTIVE':
        return 'status-inactive';

      case 'ON_LEAVE':
        return 'status-leave';

      case 'RESIGNED':
        return 'status-resigned';

      case 'TERMINATED':
        return 'status-terminated';
      default:
        return '';
    }
  }

  formatDate(date?: string): string {
    if (!date) {
      return '-';
    }

    const parts = date.substring(0, 10).split('-');

    if (parts.length !== 3) {
      return date;
    }

    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }

  editStaff(): void {
    if (!this.staff?.id) {
      return;
    }

    this.router.navigate([
      '/staff/directory/edit',
      this.staff.id
    ]);
  }

  goBack(): void {
    this.router.navigate(['/staff/directory']);
  }
}
