import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  environment
} from '../../../../../environments/environment';

import {
  Syllabus,
  SyllabusRequest,
  SyllabusUpdateRequest
} from '../models/syllabus.model';

@Injectable({
  providedIn: 'root'
})
export class SyllabusService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/syllabuses`;

  create(request: SyllabusRequest): Observable<Syllabus> {
    return this.http.post<Syllabus>(
      this.apiUrl,
      request
    );
  }

  update(
    id: number,
    request: SyllabusUpdateRequest
  ): Observable<Syllabus> {
    return this.http.put<Syllabus>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  getAll(): Observable<Syllabus[]> {
    return this.http.get<Syllabus[]>(
      this.apiUrl
    );
  }

  getById(id: number): Observable<Syllabus> {
    return this.http.get<Syllabus>(
      `${this.apiUrl}/${id}`
    );
  }

  getByOrganization(
    organizationId: number
  ): Observable<Syllabus[]> {
    return this.http.get<Syllabus[]>(
      `${this.apiUrl}/organization/${organizationId}`
    );
  }

  getByCurriculum(
    curriculumId: number
  ): Observable<Syllabus[]> {
    return this.http.get<Syllabus[]>(
      `${this.apiUrl}/curriculum/${curriculumId}`
    );
  }

  getActiveByCurriculum(
    curriculumId: number
  ): Observable<Syllabus[]> {
    return this.http.get<Syllabus[]>(
      `${this.apiUrl}/curriculum/${curriculumId}/active`
    );
  }

  getByClassSubject(
    classSubjectId: number
  ): Observable<Syllabus[]> {
    return this.http.get<Syllabus[]>(
      `${this.apiUrl}/class-subject/${classSubjectId}`
    );
  }

  getByCurriculumAndClassSubject(
    curriculumId: number,
    classSubjectId: number
  ): Observable<Syllabus[]> {
    return this.http.get<Syllabus[]>(
      `${this.apiUrl}/curriculum/${curriculumId}/class-subject/${classSubjectId}`
    );
  }

  activate(id: number): Observable<Syllabus> {
    return this.http.patch<Syllabus>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }

  deactivate(id: number): Observable<Syllabus> {
    return this.http.patch<Syllabus>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}
