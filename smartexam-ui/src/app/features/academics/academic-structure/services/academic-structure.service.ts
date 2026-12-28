import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  environment
} from '../../../../../environments/environment';

import {
  AcademicStructure,
  AcademicStructureRequest,
  AcademicStructureUpdateRequest
} from '../models/academic-structure.model';

@Injectable({
  providedIn: 'root'
})
export class AcademicStructureService {

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/academic-structures`;

  constructor(private readonly http: HttpClient) {}

  create(
    request: AcademicStructureRequest
  ): Observable<AcademicStructure> {
    return this.http.post<AcademicStructure>(
      this.apiUrl,
      request
    );
  }

  update(
    id: number,
    request: AcademicStructureUpdateRequest
  ): Observable<AcademicStructure> {
    return this.http.put<AcademicStructure>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  getAll(): Observable<AcademicStructure[]> {
    return this.http.get<AcademicStructure[]>(
      this.apiUrl
    );
  }

  getById(id: number): Observable<AcademicStructure> {
    return this.http.get<AcademicStructure>(
      `${this.apiUrl}/${id}`
    );
  }

  getByOrganization(
    organizationId: number
  ): Observable<AcademicStructure[]> {
    return this.http.get<AcademicStructure[]>(
      `${this.apiUrl}/organization/${organizationId}`
    );
  }

  getByAcademicSession(
    academicSessionId: number
  ): Observable<AcademicStructure[]> {
    return this.http.get<AcademicStructure[]>(
      `${this.apiUrl}/session/${academicSessionId}`
    );
  }

  getByClassRoom(
    classRoomId: number
  ): Observable<AcademicStructure[]> {
    return this.http.get<AcademicStructure[]>(
      `${this.apiUrl}/class/${classRoomId}`
    );
  }

  getBySection(
    sectionId: number
  ): Observable<AcademicStructure[]> {
    return this.http.get<AcademicStructure[]>(
      `${this.apiUrl}/section/${sectionId}`
    );
  }

  getBySessionAndClass(
    sessionId: number,
    classRoomId: number
  ): Observable<AcademicStructure[]> {
    return this.http.get<AcademicStructure[]>(
      `${this.apiUrl}/session/${sessionId}/class/${classRoomId}`
    );
  }

  getActiveByOrganization(
    organizationId: number
  ): Observable<AcademicStructure[]> {
    return this.http.get<AcademicStructure[]>(
      `${this.apiUrl}/organization/${organizationId}/active`
    );
  }

  activate(id: number): Observable<AcademicStructure> {
    return this.http.patch<AcademicStructure>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }

  deactivate(id: number): Observable<AcademicStructure> {
    return this.http.patch<AcademicStructure>(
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
