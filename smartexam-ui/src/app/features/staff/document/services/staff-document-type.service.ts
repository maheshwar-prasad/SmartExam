import {
  Injectable,
  inject
} from '@angular/core';

import {
  HttpClient
} from '@angular/common/http';

import {
  Observable
} from 'rxjs';

import { environment } from '../../../../../environments/environment';

import {
  StaffDocumentType,
  StaffDocumentTypeRequest,
  StaffDocumentTypeUpdateRequest
} from '../models/staff-document-type.model';


@Injectable({
  providedIn: 'root'
})
export class StaffDocumentTypeService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/staff-document-types`;


  // ============================================================
  // CREATE
  // ============================================================

  createDocumentType(
    request: StaffDocumentTypeRequest
  ): Observable<StaffDocumentType> {

    return this.http.post<StaffDocumentType>(
      this.apiUrl,
      request
    );
  }


  // ============================================================
  // UPDATE
  // ============================================================

  updateDocumentType(
    id: number,
    request: StaffDocumentTypeUpdateRequest
  ): Observable<StaffDocumentType> {

    return this.http.put<StaffDocumentType>(
      `${this.apiUrl}/${id}`,
      request
    );
  }


  // ============================================================
  // GET BY ID
  // ============================================================

  getDocumentTypeById(
    id: number
  ): Observable<StaffDocumentType> {

    return this.http.get<StaffDocumentType>(
      `${this.apiUrl}/${id}`
    );
  }


  // ============================================================
  // GET ALL
  // ============================================================

  getDocumentTypes(): Observable<StaffDocumentType[]> {

    return this.http.get<StaffDocumentType[]>(
      this.apiUrl
    );
  }


  // ============================================================
  // GET BY ORGANIZATION
  // ============================================================

  getDocumentTypesByOrganization(
    organizationId: number
  ): Observable<StaffDocumentType[]> {

    return this.http.get<StaffDocumentType[]>(
      `${this.apiUrl}/organization/${organizationId}`
    );
  }


  // ============================================================
  // GET ACTIVE
  // ============================================================

  getActiveDocumentTypes(): Observable<StaffDocumentType[]> {

    return this.http.get<StaffDocumentType[]>(
      `${this.apiUrl}/active`
    );
  }


  // ============================================================
  // ACTIVATE
  // ============================================================

  activateDocumentType(
    id: number
  ): Observable<StaffDocumentType> {

    return this.http.patch<StaffDocumentType>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  // ============================================================
  // DEACTIVATE
  // ============================================================

  deactivateDocumentType(
    id: number
  ): Observable<StaffDocumentType> {

    return this.http.patch<StaffDocumentType>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }


  // ============================================================
  // DELETE
  // ============================================================

  deleteDocumentType(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}
