import {
  Injectable,
  inject
} from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import {
  Observable
} from 'rxjs';

import {
  StaffResponse,
  StaffPageResponse,
  StaffStatus
} from '../models/staff.model';

import { AuthService } from '../../../../core/auth/auth';

@Injectable({
  providedIn: 'root'
})
export class StaffService {

  private readonly http =
    inject(HttpClient);

  private readonly authService =
    inject(AuthService);

  private readonly apiUrl =
    'http://localhost:8080/api/v1/organizations';

  /**
   * Resolve the organization from the currently authenticated user.
   * This is evaluated for each API call, so it never relies on a
   * hardcoded or stale organization ID.
   */
  private get organizationId(): number {
    const organizationId =
      this.authService.getUser()?.organizationId;

    if (organizationId == null) {
      throw new Error(
        'Organization information is missing. Please log in again.'
      );
    }

    return organizationId;
  }

  createStaff(
    formData: FormData
  ): Observable<StaffResponse> {

    return this.http.post<StaffResponse>(
      `${this.apiUrl}/${this.organizationId}/staff`,
      formData
    );
  }

  updateStaff(
    staffId: number,
    formData: FormData
  ): Observable<StaffResponse> {

    return this.http.put<StaffResponse>(
      `${this.apiUrl}/${this.organizationId}/staff/${staffId}`,
      formData
    );
  }

  getStaffById(id: number): Observable<StaffResponse> {
    return this.http.get<StaffResponse>(
      `${this.apiUrl}/${this.organizationId}/staff/${id}`
    );
  }

  getStaffPage(
    page: number,
    size: number,
    keyword?: string,
    status?: StaffStatus | '',
    active?: boolean | null
  ): Observable<StaffPageResponse> {

    let params =
      new HttpParams()
        .set('page', page)
        .set('size', size);

    if (
      keyword &&
      keyword.trim()
    ) {
      params = params.set(
        'keyword',
        keyword.trim()
      );
    }

    if (status) {
      params = params.set(
        'status',
        status
      );
    }

    if (
      active !== null &&
      active !== undefined
    ) {
      params = params.set(
        'active',
        active
      );
    }

    return this.http.get<StaffPageResponse>(
      `${this.apiUrl}/${this.organizationId}/staff`,
      {
        params
      }
    );
  }

  activateStaff(
    staffId: number
  ): Observable<StaffResponse> {

    return this.http.patch<StaffResponse>(
      `${this.apiUrl}/${this.organizationId}/staff/${staffId}/activate`,
      {}
    );
  }

  deactivateStaff(
    staffId: number
  ): Observable<StaffResponse> {

    return this.http.patch<StaffResponse>(
      `${this.apiUrl}/${this.organizationId}/staff/${staffId}/deactivate`,
      {}
    );
  }

  deleteStaff(
    staffId: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${this.organizationId}/staff/${staffId}`
    );
  }
}
