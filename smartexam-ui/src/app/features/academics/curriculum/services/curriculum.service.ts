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

import {
  environment
} from '../../../../../environments/environment';

import {
  Curriculum,
  CurriculumRequest,
  CurriculumUpdateRequest,
  CurriculumSubject,
  CurriculumSubjectRequest
} from '../models/curriculum.model';


@Injectable({
  providedIn: 'root'
})
export class CurriculumService {

  private readonly http =
    inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/curriculums`;


  // =========================================================
  // CURRICULUM
  // =========================================================

  create(
    request: CurriculumRequest
  ): Observable<Curriculum> {

    return this.http.post<Curriculum>(
      this.apiUrl,
      request
    );
  }


  update(
    id: number,
    request: CurriculumUpdateRequest
  ): Observable<Curriculum> {

    return this.http.put<Curriculum>(
      `${this.apiUrl}/${id}`,
      request
    );
  }


  getAll(): Observable<Curriculum[]> {

    return this.http.get<Curriculum[]>(
      this.apiUrl
    );
  }


  getById(
    id: number
  ): Observable<Curriculum> {

    return this.http.get<Curriculum>(
      `${this.apiUrl}/${id}`
    );
  }


  getByOrganization(
    organizationId: number
  ): Observable<Curriculum[]> {

    return this.http.get<Curriculum[]>(
      `${this.apiUrl}/organization/${organizationId}`
    );
  }


  getByAcademicSession(
    academicSessionId: number
  ): Observable<Curriculum[]> {

    return this.http.get<Curriculum[]>(
      `${this.apiUrl}/session/${academicSessionId}`
    );
  }


  getByClassRoom(
    classRoomId: number
  ): Observable<Curriculum[]> {

    return this.http.get<Curriculum[]>(
      `${this.apiUrl}/class/${classRoomId}`
    );
  }


  getBySessionAndClass(
    academicSessionId: number,
    classRoomId: number
  ): Observable<Curriculum[]> {

    return this.http.get<Curriculum[]>(
      `${this.apiUrl}/session/${academicSessionId}/class/${classRoomId}`
    );
  }


  activate(
    id: number
  ): Observable<Curriculum> {

    return this.http.patch<Curriculum>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  deactivate(
    id: number
  ): Observable<Curriculum> {

    return this.http.patch<Curriculum>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }


  delete(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }


  // =========================================================
  // CURRICULUM SUBJECTS
  // =========================================================

  getSubjects(
    curriculumId: number
  ): Observable<CurriculumSubject[]> {

    return this.http.get<CurriculumSubject[]>(
      `${this.apiUrl}/${curriculumId}/subjects`
    );
  }


  addSubject(
    curriculumId: number,
    request: CurriculumSubjectRequest
  ): Observable<CurriculumSubject> {

    return this.http.post<CurriculumSubject>(
      `${this.apiUrl}/${curriculumId}/subjects`,
      request
    );
  }


  updateSubject(
    subjectId: number,
    request: CurriculumSubjectRequest
  ): Observable<CurriculumSubject> {

    return this.http.put<CurriculumSubject>(
      `${this.apiUrl}/subjects/${subjectId}`,
      request
    );
  }


  activateSubject(
    subjectId: number
  ): Observable<CurriculumSubject> {

    return this.http.patch<CurriculumSubject>(
      `${this.apiUrl}/subjects/${subjectId}/activate`,
      {}
    );
  }


  deactivateSubject(
    subjectId: number
  ): Observable<CurriculumSubject> {

    return this.http.patch<CurriculumSubject>(
      `${this.apiUrl}/subjects/${subjectId}/deactivate`,
      {}
    );
  }


  deleteSubject(
    subjectId: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/subjects/${subjectId}`
    );
  }

}
