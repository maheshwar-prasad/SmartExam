import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../../environments/environment';

import {
  TeacherTimetable,
  TeacherTimetableRequest,
  TeacherTimetableUpdateRequest,
  TeacherTimetableSearchRequest,
  PageResponse
} from '../models/teacher-timetable.model';


@Injectable({
  providedIn: 'root'
})
export class TeacherTimetableService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/timetables`;


  // =========================================================
  // GET ALL
  // =========================================================

  getTimetables(): Observable<TeacherTimetable[]> {

    return this.http.get<TeacherTimetable[]>(
      this.apiUrl
    );
  }


  // =========================================================
  // GET BY ID
  // =========================================================

  getTimetableById(
    id: number
  ): Observable<TeacherTimetable> {

    return this.http.get<TeacherTimetable>(
      `${this.apiUrl}/${id}`
    );
  }


  // =========================================================
  // GET PAGE
  // =========================================================

  getTimetablesPage(
    page = 0,
    size = 10,
    sortBy = 'id',
    direction: 'ASC' | 'DESC' = 'DESC'
  ): Observable<PageResponse<TeacherTimetable>> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('direction', direction);


    return this.http.get<PageResponse<TeacherTimetable>>(
      `${this.apiUrl}/page`,
      { params }
    );
  }


  // =========================================================
  // SEARCH
  // =========================================================

  searchTimetables(
    request: TeacherTimetableSearchRequest
  ): Observable<PageResponse<TeacherTimetable>> {

    return this.http.post<PageResponse<TeacherTimetable>>(
      `${this.apiUrl}/search`,
      request
    );
  }


  // =========================================================
  // CREATE
  // =========================================================

  createTimetable(
    request: TeacherTimetableRequest
  ): Observable<TeacherTimetable> {

    return this.http.post<TeacherTimetable>(
      this.apiUrl,
      request
    );
  }


  // =========================================================
  // UPDATE
  // =========================================================

  updateTimetable(
    id: number,
    request: TeacherTimetableUpdateRequest
  ): Observable<TeacherTimetable> {

    return this.http.put<TeacherTimetable>(
      `${this.apiUrl}/${id}`,
      request
    );
  }


  // =========================================================
  // ACTIVATE
  // =========================================================

  activateTimetable(
    id: number
  ): Observable<TeacherTimetable> {

    return this.http.patch<TeacherTimetable>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  // =========================================================
  // DEACTIVATE
  // =========================================================

  deactivateTimetable(
    id: number
  ): Observable<TeacherTimetable> {

    return this.http.patch<TeacherTimetable>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }


  // =========================================================
  // DELETE
  // =========================================================

  deleteTimetable(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

}
