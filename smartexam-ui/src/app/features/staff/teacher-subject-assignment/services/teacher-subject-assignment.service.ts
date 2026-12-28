import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

import { environment } from '../../../../../environments/environment';

import {
  TeacherSubjectAssignment,
  TeacherSubjectAssignmentRequest,
  TeacherSubjectAssignmentUpdateRequest,
  TeacherSubjectAssignmentSearchRequest,
  PageResponse
} from '../models/teacher-subject-assignment.model';


@Injectable({
  providedIn: 'root'
})
export class TeacherSubjectAssignmentService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/teacher-subject-assignments`;


  // ============================================================
  // GET ALL
  // ============================================================

  getAssignments(): Observable<TeacherSubjectAssignment[]> {

    return this.http.get<TeacherSubjectAssignment[]>(
      this.apiUrl
    );
  }


  // ============================================================
  // GET BY ID
  // ============================================================

  getAssignmentById(
    id: number
  ): Observable<TeacherSubjectAssignment> {

    return this.http.get<TeacherSubjectAssignment>(
      `${this.apiUrl}/${id}`
    );
  }


  // ============================================================
  // GET PAGINATED
  // ============================================================

  getAssignmentsPage(
    page: number = 0,
    size: number = 10,
    sortBy: string = 'id',
    direction: 'ASC' | 'DESC' = 'DESC'
  ): Observable<PageResponse<TeacherSubjectAssignment>> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('direction', direction);

    return this.http.get<
      PageResponse<TeacherSubjectAssignment>
    >(
      `${this.apiUrl}/page`,
      { params }
    );
  }


  // ============================================================
  // SEARCH
  // ============================================================

  searchAssignments(
    request: TeacherSubjectAssignmentSearchRequest
  ): Observable<PageResponse<TeacherSubjectAssignment>> {

    return this.http.post<
      PageResponse<TeacherSubjectAssignment>
    >(
      `${this.apiUrl}/search`,
      request
    );
  }


  // ============================================================
  // CREATE
  // ============================================================

  createAssignment(
    request: TeacherSubjectAssignmentRequest
  ): Observable<TeacherSubjectAssignment> {

    return this.http.post<TeacherSubjectAssignment>(
      this.apiUrl,
      request
    );
  }


  // ============================================================
  // UPDATE
  // ============================================================

  updateAssignment(
    id: number,
    request: TeacherSubjectAssignmentUpdateRequest
  ): Observable<TeacherSubjectAssignment> {

    return this.http.put<TeacherSubjectAssignment>(
      `${this.apiUrl}/${id}`,
      request
    );
  }


  // ============================================================
  // ACTIVATE
  // ============================================================

  activateAssignment(
    id: number
  ): Observable<TeacherSubjectAssignment> {

    return this.http.patch<TeacherSubjectAssignment>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  // ============================================================
  // DEACTIVATE
  // ============================================================

  deactivateAssignment(
    id: number
  ): Observable<TeacherSubjectAssignment> {

    return this.http.patch<TeacherSubjectAssignment>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }


  // ============================================================
  // DELETE
  // ============================================================

  deleteAssignment(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}
