
import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth';

import { TeacherService } from '../../../../staff/teacher/services/teacher.service';
import { Teacher } from '../../../../staff/teacher/models/teacher.model';

import { LeaveTypeService } from '../../../../staff/leave/leave-type/services/leave-type.service';
import { LeaveType } from '../../../../staff/leave/leave-type/models/leave-type.model';

import { AcademicSessionService } from '../../../../institution/academic-session/academic-session.service';
import { AcademicSession } from '../../../../institution/academic-session/academic-session.model';

import { LeaveRequestService } from '../../../services/leave-request.service';
import {
  LeaveRequest,
  LeaveRequestCreate,
  LeaveRequestUpdate
} from '../../../models/leave-request.model';

@Component({
  selector: 'app-my-leave-requests',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './my-leave-requests.html',
  styleUrl: './my-leave-requests.css'
})
export class MyLeaveRequestsComponent implements OnInit {

  private readonly authService = inject(AuthService);
  private readonly teacherService = inject(TeacherService);
  private readonly leaveTypeService = inject(LeaveTypeService);
  private readonly academicSessionService = inject(AcademicSessionService);
  private readonly leaveRequestService = inject(LeaveRequestService);
  private readonly cdr = inject(ChangeDetectorRef);

  userId: number | null = null;
  organizationId: number | null = null;
  userRole = '';

  teacher: Teacher | null = null;
  teachers: Teacher[] = [];

  selectedTeacherId: number | null = null;
  selectedLeaveTypeId: number | null = null;
  selectedSessionId: number | null = null;

  leaveTypes: LeaveType[] = [];
  academicSessions: AcademicSession[] = [];
  leaveRequests: LeaveRequest[] = [];

  fromDate = '';
  toDate = '';
  reason = '';

  loading = false;
  submitting = false;
  showForm = false;

  successMessage = '';
  errorMessage = '';
  editingRequestId: number | null = null;

  get isAdmin(): boolean {
    return this.userRole === 'ADMIN';
  }

  ngOnInit(): void {
    const user = this.authService.getUser();

    console.log('Logged-in user:', user);

    if (!user?.userId || !user.organizationId) {
      this.errorMessage =
        'User or organization information is missing. Please log in again.';
      return;
    }

    this.userId = Number(user.userId);
    this.organizationId = Number(user.organizationId);
    this.userRole = String(user.role || '').toUpperCase();

    this.loadInitialData();
  }

  loadInitialData(): void {
    if (!this.userId || !this.organizationId) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      teachers: this.teacherService.getTeachers(),
      leaveTypes: this.leaveTypeService.getLeaveTypesByOrganization(
        this.organizationId
      ),
      sessions: this.academicSessionService.getAcademicSessions()
    }).subscribe({
      next: (result) => {
        console.log('Teachers:', result.teachers);
        console.log('Leave types:', result.leaveTypes);
        console.log('Academic sessions:', result.sessions);

        this.teachers = result.teachers.filter(
          teacher =>
            teacher.active === true &&
            Number(teacher.organizationId) === this.organizationId
        );

        this.leaveTypes = result.leaveTypes.filter(
          type =>
            type.active === true &&
            Number(type.organizationId) === this.organizationId
        );

        this.academicSessions = result.sessions.filter(
          session =>
            session.active === true &&
            Number(session.organizationId) === this.organizationId
        );

        const currentSession = this.academicSessions.find(
          session => session.currentSession === true
        );

        this.selectedSessionId = currentSession?.id ?? null;

        if (this.isAdmin) {
          // Admin can select any active teacher in this organization.
          this.teacher = null;
          this.selectedTeacherId = null;
          this.leaveRequests = [];

          if (this.teachers.length === 0) {
            this.errorMessage =
              'No active teacher profiles are available in this organization.';
          }
        } else {
          // Teacher account can access only its own teacher profile.
          this.teacher = this.teachers.find(
            teacher =>
              Number(teacher.userId) === this.userId
          ) ?? null;

          this.selectedTeacherId = this.teacher?.id ?? null;

          if (!this.teacher) {
            this.errorMessage =
              'No active teacher profile is linked to your login account. Please contact the administrator.';
          } else if (this.selectedSessionId) {
            this.loadMyRequests();
          }
        }

        if (!this.selectedSessionId) {
          this.errorMessage =
            'No active academic session is configured for your organization.';
        }

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Initial leave data error:', error);

        this.errorMessage =
          error?.error?.message ||
          'Unable to load teachers, leave types or academic sessions.';

        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onTeacherChange(): void {
    if (!this.isAdmin) {
      return;
    }

    this.teacher = this.teachers.find(
      teacher => Number(teacher.id) === Number(this.selectedTeacherId)
    ) ?? null;

    this.leaveRequests = [];
    this.errorMessage = '';

    if (this.teacher) {
      this.loadMyRequests();
      this.cdr.detectChanges();
    }

    this.cdr.detectChanges();
  }

  loadMyRequests(): void {
    if (!this.teacher || !this.selectedSessionId) {
      this.leaveRequests = [];
      this.loading = false;
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.leaveRequestService
      .getByTeacherAndSession(
        this.teacher.id,
        this.selectedSessionId
      )
      .subscribe({
        next: (data) => {
          console.log('Leave history:', data);

          this.leaveRequests = data ?? [];
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Leave history error:', error);

          this.leaveRequests = [];
          this.errorMessage =
            error?.error?.message ||
            'Unable to load leave history.';

          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  onSessionChange(): void {
    if (this.teacher) {
      this.loadMyRequests();
    }
  }

  get numberOfDays(): number {
    if (!this.fromDate || !this.toDate) {
      return 0;
    }

    const from = new Date(`${this.fromDate}T00:00:00`);
    const to = new Date(`${this.toDate}T00:00:00`);

    if (
      Number.isNaN(from.getTime()) ||
      Number.isNaN(to.getTime()) ||
      to < from
    ) {
      return 0;
    }

    return Math.floor(
      (to.getTime() - from.getTime()) / 86400000
    ) + 1;
  }

  openForm(): void {
    this.resetForm();

    if (this.isAdmin && !this.teacher) {
      this.errorMessage = 'Please select a teacher first.';
      return;
    }

    if (!this.teacher) {
      this.errorMessage =
        'You must have an active teacher profile to apply for leave.';
      return;
    }

    this.showForm = true;
    this.cdr.detectChanges();
  }

  closeForm(): void {
    this.showForm = false;
    this.resetForm();
    this.cdr.detectChanges();
  }

  resetForm(): void {
    this.selectedLeaveTypeId = null;
    this.fromDate = '';
    this.toDate = '';
    this.reason = '';
    this.errorMessage = '';
  }

  submitRequest(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (!this.teacher || !this.organizationId) {
      this.errorMessage = 'Please select a valid teacher.';
      return;
    }

    if (!this.selectedLeaveTypeId || !this.selectedSessionId) {
      this.errorMessage = 'Please select leave type and academic session.';
      return;
    }

    if (!this.fromDate || !this.toDate || this.numberOfDays <= 0) {
      this.errorMessage = 'Please select a valid leave date range.';
      return;
    }

    if (!this.reason.trim()) {
      this.errorMessage = 'Please enter the reason for leave.';
      return;
    }

    const request: LeaveRequestUpdate = {
      organizationId: this.organizationId,
      teacherId: this.teacher.id,
      leaveTypeId: this.selectedLeaveTypeId,
      academicSessionId: this.selectedSessionId,
      fromDate: this.fromDate,
      toDate: this.toDate,
      reason: this.reason.trim()
    };

    this.submitting = true;

    const operation = this.editingRequestId
      ? this.leaveRequestService.updateLeaveRequest(
          this.editingRequestId,
          request
        )
      : this.leaveRequestService.createLeaveRequest(
          request as LeaveRequestCreate
        );

    operation.subscribe({

      next: () => {

        this.submitting = false;
        this.showForm = false;

        this.successMessage = this.editingRequestId
          ? 'Leave application updated successfully.'
          : 'Leave application submitted successfully.';

        this.editingRequestId = null;

        this.resetForm();

        this.loadMyRequests();
        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Leave request save error:', error);

        this.submitting = false;

        this.errorMessage =
          error?.error?.message ||
          'Unable to save leave application.';

        this.cdr.detectChanges();
      }
    });
  }

  cancelRequest(request: LeaveRequest): void {
    if (request.status !== 'PENDING') {
      return;
    }

    if (!confirm('Are you sure you want to cancel this leave application?')) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.leaveRequestService.cancelLeaveRequest(request.id).subscribe({
      next: () => {
        this.successMessage =
          'Leave application cancelled successfully.';
        this.loadMyRequests();
      },
      error: (error) => {
        console.error('Cancel request error:', error);

        this.errorMessage =
          error?.error?.message ||
          'Unable to cancel leave application.';

        this.cdr.detectChanges();
      }
    });
  }

  trackById(index: number, request: LeaveRequest): number {
    return request.id;
  }

  editRequest(request: LeaveRequest): void {

    if (request.status !== 'PENDING') {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    // For Admin, keep the selected teacher synchronized.
    if (this.isAdmin) {
      this.selectedTeacherId = request.teacherId;
      this.onTeacherChange();
    }

    this.editingRequestId = request.id;

    this.selectedLeaveTypeId = request.leaveTypeId;
    this.selectedSessionId = request.academicSessionId;

    this.fromDate = request.fromDate?.substring(0, 10) ?? '';
    this.toDate = request.toDate?.substring(0, 10) ?? '';
    this.reason = request.reason ?? '';

    this.showForm = true;

    this.cdr.detectChanges();
  }


  approveRequest(request: LeaveRequest): void {
    if (!this.isAdmin || request.status !== 'PENDING' || !this.userId) {
      return;
    }

    const comments = window.prompt(
      'Enter approval comments (optional):',
      'Leave request approved.'
    );

    if (comments === null) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.leaveRequestService
      .approveLeaveRequest(request.id, this.userId, comments.trim())
      .subscribe({
        next: () => {
          this.successMessage = 'Leave request approved successfully.';
          this.loadMyRequests();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Approve leave request error:', error);
          this.errorMessage =
            error?.error?.message || 'Unable to approve leave request.';
          this.cdr.detectChanges();
        }
      });
  }

  rejectRequest(request: LeaveRequest): void {
    if (!this.isAdmin || request.status !== 'PENDING' || !this.userId) {
      return;
    }

    const comments = window.prompt(
      'Please enter the reason for rejecting this leave request:'
    );

    if (comments === null) {
      return;
    }

    if (!comments.trim()) {
      this.errorMessage = 'Rejection comments are required.';
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.leaveRequestService
      .rejectLeaveRequest(request.id, this.userId, comments.trim())
      .subscribe({
        next: () => {
          this.successMessage = 'Leave request rejected successfully.';
          this.loadMyRequests();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Reject leave request error:', error);
          this.errorMessage =
            error?.error?.message || 'Unable to reject leave request.';
          this.cdr.detectChanges();
        }
      });
  }

}
