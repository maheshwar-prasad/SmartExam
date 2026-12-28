import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  LeaveType,
  LeaveTypeRequest,
  LeaveTypeUpdateRequest,
  LeaveTypePageResponse
} from '../models/leave-type.model';

import { environment } from '../../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LeaveTypeService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/leave-types`;

  createLeaveType(
    request: LeaveTypeRequest
  ): Observable<LeaveType> {
    return this.http.post<LeaveType>(
      this.apiUrl,
      request
    );
  }

  updateLeaveType(
    id: number,
    request: LeaveTypeUpdateRequest
  ): Observable<LeaveType> {
    return this.http.put<LeaveType>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  getLeaveTypeById(
    id: number
  ): Observable<LeaveType> {
    return this.http.get<LeaveType>(
      `${this.apiUrl}/${id}`
    );
  }

  getLeaveTypes(): Observable<LeaveType[]> {
    return this.http.get<LeaveType[]>(
      this.apiUrl
    );
  }

  getLeaveTypesPage(
    page = 0,
    size = 10,
    sortBy = 'id',
    direction: 'ASC' | 'DESC' = 'DESC'
  ): Observable<LeaveTypePageResponse> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('direction', direction);

    return this.http.get<LeaveTypePageResponse>(
      `${this.apiUrl}/page`,
      { params }
    );
  }

  getLeaveTypesByOrganization(
    organizationId: number
  ): Observable<LeaveType[]> {
    return this.http.get<LeaveType[]>(
      `${this.apiUrl}/organization/${organizationId}`
    );
  }

  activateLeaveType(
    id: number
  ): Observable<LeaveType> {
    return this.http.patch<LeaveType>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }

  deactivateLeaveType(
    id: number
  ): Observable<LeaveType> {
    return this.http.patch<LeaveType>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }

  deleteLeaveType(
    id: number
  ): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}
