import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  environment
} from '../../../../../environments/environment';

import {
  ExamSubject,
  ExamSubjectRequest
} from '../models/exam-subject.model';

import { PageResponse } from '../../subject/models/subject.model';

@Injectable({
  providedIn: 'root'
})
export class ExamSubjectService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/exam-subjects`;

  getAll(): Observable<ExamSubject[]> {
    return this.http.get<ExamSubject[]>(this.apiUrl);
  }

  getByExamId(examId: number): Observable<ExamSubject[]> {
    return this.http.get<ExamSubject[]>(
      `${this.apiUrl}/exam/${examId}`
    );
  }

  getPage(
    page = 0,
    size = 10
  ): Observable<PageResponse<ExamSubject>> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http.get<PageResponse<ExamSubject>>(
      `${this.apiUrl}/page`,
      { params }
    );
  }

  create(request: ExamSubjectRequest): Observable<ExamSubject> {
    return this.http.post<ExamSubject>(
      this.apiUrl,
      request
    );
  }

  update(
    id: number,
    request: ExamSubjectRequest
  ): Observable<ExamSubject> {
    return this.http.put<ExamSubject>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  activate(id: number): Observable<ExamSubject> {
    return this.http.patch<ExamSubject>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }

  deactivate(id: number): Observable<ExamSubject> {
    return this.http.patch<ExamSubject>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }
}
