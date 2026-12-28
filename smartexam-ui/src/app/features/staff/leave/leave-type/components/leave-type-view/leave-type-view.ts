import { CommonModule } from '@angular/common';
import { Component, OnInit, inject , ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { LeaveTypeService } from '../../services/leave-type.service';
import { LeaveType } from '../../models/leave-type.model';

@Component({
  selector: 'app-leave-type-view',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './leave-type-view.html',
  styleUrl: './leave-type-view.scss'
})
export class LeaveTypeViewComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly leaveTypeService = inject(LeaveTypeService);
  private readonly cdr = inject(ChangeDetectorRef);

  leaveType: LeaveType | null = null;

  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.errorMessage = 'Leave type ID is required.';
      return;
    }

    const leaveTypeId = Number(id);

    if (Number.isNaN(leaveTypeId) || leaveTypeId <= 0) {
      this.errorMessage = 'Invalid leave type ID.';
      return;
    }

    this.loadLeaveType(leaveTypeId);
  }

  private loadLeaveType(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.leaveTypeService
      .getLeaveTypeById(id)
      .subscribe({
        next: response => {
          this.leaveType = response;
          this.loading = false;
          this.cdr.detectChanges();
        },

        error: error => {
          console.error(
            'Error loading leave type:',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            error?.message ??
            'Unable to load leave type.';

          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  editLeaveType(): void {
    if (!this.leaveType) {
      return;
    }

    this.router.navigate([
      '/staff/leave/leave-types/edit',
      this.leaveType.id
    ]);
  }

  goBack(): void {
    this.router.navigate([
      '/staff/leave/leave-type'
    ]);
  }

  activateLeaveType(): void {
    if (!this.leaveType) {
      return;
    }

    if (
      !confirm(
        `Activate "${this.leaveType.name}"?`
      )
    ) {
      return;
    }

    this.leaveTypeService
      .activateLeaveType(this.leaveType.id)
      .subscribe({
        next: response => {
          this.leaveType = response;
        },

        error: error => {
          console.error(
            'Error activating leave type:',
            error
          );

          alert(
            error?.error?.message ??
            'Unable to activate leave type.'
          );
        }
      });
  }

  deactivateLeaveType(): void {
    if (!this.leaveType) {
      return;
    }

    if (
      !confirm(
        `Deactivate "${this.leaveType.name}"?`
      )
    ) {
      return;
    }

    this.leaveTypeService
      .deactivateLeaveType(this.leaveType.id)
      .subscribe({
        next: response => {
          this.leaveType = response;
        },

        error: error => {
          console.error(
            'Error deactivating leave type:',
            error
          );

          alert(
            error?.error?.message ??
            'Unable to deactivate leave type.'
          );
        }
      });
  }

  getCarryForwardText(): string {
    if (!this.leaveType) {
      return 'No';
    }

    if (!this.leaveType.carryForwardAllowed) {
      return 'No';
    }

    if (
      this.leaveType.maxCarryForwardDays !== null &&
      this.leaveType.maxCarryForwardDays !== undefined
    ) {
      return `Yes - Maximum ${this.leaveType.maxCarryForwardDays} days`;
    }

    return 'Yes';
  }
}
