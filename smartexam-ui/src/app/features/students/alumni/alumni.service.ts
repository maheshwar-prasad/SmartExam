import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  Alumni,
  AlumniRequest,
  PageResponse
} from './alumni.model';


@Injectable({
  providedIn: 'root'
})
export class AlumniService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/alumni`;


  // =========================================================
  // Create
  // =========================================================

  create(
    request: AlumniRequest
  ): Observable<Alumni> {

    return this.http.post<Alumni>(
      this.apiUrl,
      request
    );
  }


  // =========================================================
  // Update
  // =========================================================

  update(
    id: number,
    request: AlumniRequest
  ): Observable<Alumni> {

    return this.http.put<Alumni>(
      `${this.apiUrl}/${id}`,
      request
    );
  }


  // =========================================================
  // Get by ID
  // =========================================================

  getById(
    id: number
  ): Observable<Alumni> {

    return this.http.get<Alumni>(
      `${this.apiUrl}/${id}`
    );
  }


  // =========================================================
  // Get paginated Alumni
  // =========================================================

  getAll(
    page: number = 0,
    size: number = 20
  ): Observable<PageResponse<Alumni>> {

    return this.http.get<PageResponse<Alumni>>(
      `${this.apiUrl}?page=${page}&size=${size}`
    );
  }


  // =========================================================
  // Activate
  // =========================================================

  activate(
    id: number
  ): Observable<void> {

    return this.http.patch<void>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  // =========================================================
  // Deactivate
  // =========================================================

  deactivate(
    id: number
  ): Observable<void> {

    return this.http.patch<void>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }

}
