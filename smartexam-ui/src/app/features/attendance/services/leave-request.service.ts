
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  LeaveRequest,
  LeaveRequestCreate,
  LeaveRequestUpdate,
  LeaveRequestPage
} from '../models/leave-request.model';

@Injectable({
  providedIn: 'root'
})
export class LeaveRequestService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/leave-requests`;

  createLeaveRequest(
    request: LeaveRequestCreate
  ): Observable<LeaveRequest> {
    return this.http.post<LeaveRequest>(
      this.apiUrl,
      request
    );
  }

  updateLeaveRequest(
    id: number,
    request: LeaveRequestUpdate
  ): Observable<LeaveRequest> {
    return this.http.put<LeaveRequest>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  getLeaveRequestById(
    id: number
  ): Observable<LeaveRequest> {
    return this.http.get<LeaveRequest>(
      `${this.apiUrl}/${id}`
    );
  }

  getAllLeaveRequests(): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(
      this.apiUrl
    );
  }

  getLeaveRequestsPage(
    page = 0,
    size = 5,
    sortBy = 'appliedAt',
    direction: 'ASC' | 'DESC' = 'DESC'
  ): Observable<LeaveRequestPage> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('direction', direction);

    return this.http.get<LeaveRequestPage>(
      `${this.apiUrl}/page`,
      { params }
    );
  }

  getByOrganization(
    organizationId: number
  ): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(
      `${this.apiUrl}/organization/${organizationId}`
    );
  }

  getByTeacher(
    teacherId: number
  ): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(
      `${this.apiUrl}/teacher/${teacherId}`
    );
  }

  getByTeacherAndSession(
    teacherId: number,
    academicSessionId: number
  ): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(
      `${this.apiUrl}/teacher/${teacherId}/session/${academicSessionId}`
    );
  }

  getByStatus(
    organizationId: number,
    status: string
  ): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(
      `${this.apiUrl}/organization/${organizationId}/status/${status}`
    );
  }

  approveLeaveRequest(
    id: number,
    approvedBy: number,
    comments?: string
  ): Observable<LeaveRequest> {

    let params = new HttpParams()
      .set('approvedBy', approvedBy);

    if (comments) {
      params = params.set('comments', comments);
    }

    return this.http.patch<LeaveRequest>(
      `${this.apiUrl}/${id}/approve`,
      {},
      { params }
    );
  }

  rejectLeaveRequest(
    id: number,
    rejectedBy: number,
    comments?: string
  ): Observable<LeaveRequest> {

    let params = new HttpParams()
      .set('rejectedBy', rejectedBy);

    if (comments) {
      params = params.set('comments', comments);
    }

    return this.http.patch<LeaveRequest>(
      `${this.apiUrl}/${id}/reject`,
      {},
      { params }
    );
  }

  cancelLeaveRequest(
    id: number
  ): Observable<LeaveRequest> {
    return this.http.patch<LeaveRequest>(
      `${this.apiUrl}/${id}/cancel`,
      {}
    );
  }

  activateLeaveRequest(
    id: number
  ): Observable<LeaveRequest> {
    return this.http.patch<LeaveRequest>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }

  deactivateLeaveRequest(
    id: number
  ): Observable<LeaveRequest> {
    return this.http.patch<LeaveRequest>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }

  deleteLeaveRequest(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}
