import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpParams
} from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  AcademicSession,
  AcademicSessionCreateRequest,
  AcademicSessionUpdateRequest,
  AcademicSessionPageResponse
} from './academic-session.model';

@Injectable({
  providedIn: 'root'
})
export class AcademicSessionService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/v1/academic-sessions';

  createAcademicSession(
    request: AcademicSessionCreateRequest
  ): Observable<AcademicSession> {
    return this.http.post<AcademicSession>(
      this.apiUrl,
      request
    );
  }

  updateAcademicSession(
    id: number,
    request: AcademicSessionUpdateRequest
  ): Observable<AcademicSession> {
    return this.http.put<AcademicSession>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  getAcademicSessionById(
    id: number
  ): Observable<AcademicSession> {
    return this.http.get<AcademicSession>(
      `${this.apiUrl}/${id}`
    );
  }

  getAcademicSessions(): Observable<AcademicSession[]> {
    return this.http.get<AcademicSession[]>(
      this.apiUrl
    );
  }

  getAcademicSessionsPage(
    page: number = 0,
    size: number = 20
  ): Observable<AcademicSessionPageResponse> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', 'startDate')
      .set('direction', 'desc');

    return this.http.get<AcademicSessionPageResponse>(
      `${this.apiUrl}/page`,
      { params }
    );
  }

  activateAcademicSession(
    id: number
  ): Observable<AcademicSession> {
    return this.http.patch<AcademicSession>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }

  deactivateAcademicSession(
    id: number
  ): Observable<AcademicSession> {
    return this.http.patch<AcademicSession>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }

  deleteAcademicSession(
    id: number
  ): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  searchAcademicSessions(
    searchText: string
  ): Observable<AcademicSession[]> {

    return this.http.post<AcademicSession[]>(
      `${this.apiUrl}/search`,
      {
        searchText
      }
    );
  }
}
