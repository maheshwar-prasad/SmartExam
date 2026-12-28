import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpParams
} from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../../environments/environment';

import {
  ClassSubject,
  ClassSubjectRequest,
  ClassSubjectUpdateRequest,
  ClassSubjectSearchRequest,
  ClassSubjectPageResponse
} from '../models/class-subject.model';

@Injectable({
  providedIn: 'root'
})
export class ClassSubjectService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/class-subjects`;


  // =========================================================
  // GET ALL
  // =========================================================

  getClassSubjects(): Observable<ClassSubject[]> {

    return this.http.get<ClassSubject[]>(
      this.apiUrl
    );
  }


  // =========================================================
  // GET BY ID
  // =========================================================

//   getClassSubjectById(
//     id: number
//   ): Observable<ClassSubject> {
//
//     return this.http.get<ClassSubject>(
//       `${this.apiUrl}/${id}`
//     );
//   }
getClassSubjectById(id: number): Observable<ClassSubject> {
  return this.http.get<ClassSubject>(
    `${this.apiUrl}/${id}`
  );
}


  // =========================================================
  // GET PAGE
  // =========================================================

  getClassSubjectsPage(
    page: number = 0,
    size: number = 10,
    sortBy: string = 'id',
    direction: 'ASC' | 'DESC' = 'ASC'
  ): Observable<ClassSubjectPageResponse> {

    const params =
      new HttpParams()
        .set('page', page)
        .set('size', size)
        .set('sortBy', sortBy)
        .set('direction', direction);

    return this.http.get<ClassSubjectPageResponse>(
      `${this.apiUrl}/page`,
      { params }
    );
  }


  // =========================================================
  // SEARCH
  // =========================================================

  searchClassSubjects(
    request: ClassSubjectSearchRequest
  ): Observable<ClassSubjectPageResponse> {

    return this.http.post<ClassSubjectPageResponse>(
      `${this.apiUrl}/search`,
      request
    );
  }


  // =========================================================
  // CREATE
  // =========================================================

  createClassSubject(
    request: ClassSubjectRequest
  ): Observable<ClassSubject> {

    return this.http.post<ClassSubject>(
      this.apiUrl,
      request
    );
  }


  // =========================================================
  // UPDATE
  // =========================================================

  updateClassSubject(
    id: number,
    request: ClassSubjectUpdateRequest
  ): Observable<ClassSubject> {

    return this.http.put<ClassSubject>(
      `${this.apiUrl}/${id}`,
      request
    );
  }


  // =========================================================
  // ACTIVATE
  // =========================================================

  activateClassSubject(
    id: number
  ): Observable<ClassSubject> {

    return this.http.patch<ClassSubject>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  // =========================================================
  // DEACTIVATE
  // =========================================================

  deactivateClassSubject(
    id: number
  ): Observable<ClassSubject> {

    return this.http.patch<ClassSubject>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }


  // =========================================================
  // DELETE
  // =========================================================

  deleteClassSubject(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

}
