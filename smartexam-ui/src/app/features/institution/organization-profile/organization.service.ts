import { Injectable, inject } from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import {
  Observable
} from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  Organization,
  OrganizationCreateRequest,
  OrganizationUpdateRequest,
  PageResponse
} from './organization.model';


@Injectable({
  providedIn: 'root'
})
export class OrganizationService {

  private readonly http =
    inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/organizations`;


  // =========================================================
  // CREATE
  // =========================================================

  create(
    request: OrganizationCreateRequest
  ): Observable<Organization> {

    return this.http.post<Organization>(
      this.apiUrl,
      request
    );

  }


  // =========================================================
  // UPDATE
  // =========================================================

  update(
    id: number,
    request: OrganizationUpdateRequest
  ): Observable<Organization> {

    return this.http.put<Organization>(
      `${this.apiUrl}/${id}`,
      request
    );

  }


  // =========================================================
  // GET BY ID
  // =========================================================

  getById(
    id: number
  ): Observable<Organization> {

    return this.http.get<Organization>(
      `${this.apiUrl}/${id}`
    );

  }


  // =========================================================
  // GET ORGANIZATIONS
  // Backend returns Page<OrganizationResponse>
  // =========================================================

  getOrganizations(
    page: number = 0,
    size: number = 20
  ): Observable<PageResponse<Organization>> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', 'name')
      .set('direction', 'asc');

    return this.http.get<PageResponse<Organization>>(
      this.apiUrl,
      { params }
    );

  }


  // =========================================================
  // GET PAGINATED
  // =========================================================

  getOrganizationsPage(
    page: number = 0,
    size: number = 20
  ): Observable<PageResponse<Organization>> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', 'name')
      .set('direction', 'asc');

    return this.http.get<PageResponse<Organization>>(
      `${this.apiUrl}`,
      { params }
    );

  }


  // =========================================================
  // ACTIVATE
  // =========================================================

  activate(
    id: number
  ): Observable<Organization> {

    return this.http.patch<Organization>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );

  }


  // =========================================================
  // DEACTIVATE
  // =========================================================

  deactivate(
    id: number
  ): Observable<Organization> {

    return this.http.patch<Organization>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );

  }


  // =========================================================
  // SOFT DELETE
  // =========================================================

  delete(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );

  }


  // =========================================================
  // UPLOAD LOGO
  // =========================================================

  uploadLogo(
    organizationId: number,
    file: File
  ): Observable<Organization> {

    const formData = new FormData();

    formData.append('file', file);

    return this.http.post<Organization>(
      `${this.apiUrl}/${organizationId}/logo`,
      formData
    );

  }


  // =========================================================
  // GET LOGO
  // =========================================================

  getLogo(
    organizationId: number
  ): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/${organizationId}/logo`,
      {
        responseType: 'blob'
      }
    );

  }


  // =========================================================
  // DELETE LOGO
  // =========================================================

  deleteLogo(
    organizationId: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${organizationId}/logo`
    );

  }

}
