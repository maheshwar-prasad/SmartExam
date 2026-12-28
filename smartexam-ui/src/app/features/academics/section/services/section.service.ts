import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

import {
  Section,
  SectionRequest,
  SectionUpdateRequest,
  SectionSearchRequest,
  SectionPageResponse
} from '../models/section.model';

import { environment } from '../../../../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class SectionService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/sections`;


  // ============================================================
  // GET ALL
  // ============================================================

  getSections(): Observable<Section[]> {

    return this.http.get<Section[]>(
      this.apiUrl
    );

  }


  // ============================================================
  // GET BY ID
  // ============================================================

  getSectionById(
    id: number
  ): Observable<Section> {

    return this.http.get<Section>(
      `${this.apiUrl}/${id}`
    );

  }


  // ============================================================
  // PAGINATION
  // ============================================================

  getSectionsPage(
    page = 0,
    size = 10,
    sortBy = 'id',
    direction: 'ASC' | 'DESC' = 'DESC'
  ): Observable<SectionPageResponse> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('direction', direction);


    return this.http.get<SectionPageResponse>(
      `${this.apiUrl}/page`,
      { params }
    );

  }


  // ============================================================
  // SEARCH
  // ============================================================

  searchSections(
    request: SectionSearchRequest
  ): Observable<SectionPageResponse> {

    return this.http.post<SectionPageResponse>(
      `${this.apiUrl}/search`,
      request
    );

  }


  // ============================================================
  // CREATE
  // ============================================================

  createSection(
    request: SectionRequest
  ): Observable<Section> {

    return this.http.post<Section>(
      this.apiUrl,
      request
    );

  }


  // ============================================================
  // UPDATE
  // ============================================================

  updateSection(
    id: number,
    request: SectionUpdateRequest
  ): Observable<Section> {

    return this.http.put<Section>(
      `${this.apiUrl}/${id}`,
      request
    );

  }


  // ============================================================
  // ACTIVATE
  // ============================================================

  activateSection(
    id: number
  ): Observable<Section> {

    return this.http.patch<Section>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );

  }


  // ============================================================
  // DEACTIVATE
  // ============================================================

  deactivateSection(
    id: number
  ): Observable<Section> {

    return this.http.patch<Section>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );

  }


  // ============================================================
  // DELETE
  // ============================================================

  deleteSection(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );

  }

}
