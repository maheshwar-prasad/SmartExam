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
  environment
} from '../../../../../environments/environment';

import {
  Subject,
  SubjectRequest,
  SubjectUpdateRequest,
  SubjectSearchRequest,
  PageResponse
} from '../models/subject.model';


@Injectable({
  providedIn: 'root'
})
export class SubjectService {

  private readonly http =
    inject(HttpClient);


  // =========================================================
  // API URL
  // =========================================================

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/subjects`;


  // =========================================================
  // GET ALL SUBJECTS
  // =========================================================

  getSubjects():
    Observable<Subject[]> {

    return this.http.get<Subject[]>(
      this.apiUrl
    );
  }


  // =========================================================
  // GET SUBJECT BY ID
  // =========================================================

  getSubjectById(
    id: number
  ): Observable<Subject> {

    return this.http.get<Subject>(
      `${this.apiUrl}/${id}`
    );
  }


  // =========================================================
  // GET PAGINATED SUBJECTS
  // =========================================================

  getSubjectsPage(
    page = 0,
    size = 10,
    sortBy = 'id',
    direction: 'ASC' | 'DESC' = 'DESC'
  ): Observable<PageResponse<Subject>> {

    const params =
      new HttpParams()
        .set(
          'page',
          page
        )
        .set(
          'size',
          size
        )
        .set(
          'sortBy',
          sortBy
        )
        .set(
          'direction',
          direction
        );

    return this.http.get<
      PageResponse<Subject>
    >(
      `${this.apiUrl}/page`,
      {
        params
      }
    );
  }


  // =========================================================
  // SEARCH SUBJECTS
  // =========================================================

  searchSubjects(
    request: SubjectSearchRequest
  ): Observable<PageResponse<Subject>> {

    return this.http.post<
      PageResponse<Subject>
    >(
      `${this.apiUrl}/search`,
      request
    );
  }


  // =========================================================
  // CREATE SUBJECT
  // =========================================================

  createSubject(
    request: SubjectRequest
  ): Observable<Subject> {

    return this.http.post<Subject>(
      this.apiUrl,
      request
    );
  }


  // =========================================================
  // UPDATE SUBJECT
  // =========================================================

  updateSubject(
    id: number,
    request: SubjectUpdateRequest
  ): Observable<Subject> {

    return this.http.put<Subject>(
      `${this.apiUrl}/${id}`,
      request
    );
  }


  // =========================================================
  // ACTIVATE SUBJECT
  // =========================================================

  activateSubject(
    id: number
  ): Observable<Subject> {

    return this.http.patch<Subject>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  // =========================================================
  // DEACTIVATE SUBJECT
  // =========================================================

  deactivateSubject(
    id: number
  ): Observable<Subject> {

    return this.http.patch<Subject>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }


  // =========================================================
  // DELETE SUBJECT
  // =========================================================

  deleteSubject(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

}
