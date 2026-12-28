import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  ParentGuardian,
  ParentGuardianRequest,
  StudentParentGuardian
} from './parent-guardian.model';

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ParentGuardianService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/parent-guardians`;

  private readonly relationshipApiUrl =
    `${environment.apiUrl}/api/v1/student-parent-guardians`;

  // =========================================================
  // Parent / Guardian
  // =========================================================

  getParentGuardians(
    page: number = 0,
    size: number = 20
  ): Observable<PageResponse<ParentGuardian>> {

    return this.http.get<PageResponse<ParentGuardian>>(
      `${this.apiUrl}?page=${page}&size=${size}`
    );
  }

  getParentGuardian(
    id: number
  ): Observable<ParentGuardian> {

    return this.http.get<ParentGuardian>(
      `${this.apiUrl}/${id}`
    );
  }

  createParentGuardian(
    request: ParentGuardianRequest
  ): Observable<ParentGuardian> {

    return this.http.post<ParentGuardian>(
      this.apiUrl,
      request
    );
  }

  updateParentGuardian(
    id: number,
    request: ParentGuardianRequest
  ): Observable<ParentGuardian> {

    return this.http.put<ParentGuardian>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  activateParentGuardian(
    id: number
  ): Observable<void> {

    return this.http.patch<void>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }

  deactivateParentGuardian(
    id: number
  ): Observable<void> {

    return this.http.patch<void>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }

  // =========================================================
  // Student ↔ Parent / Guardian
  // =========================================================

  getStudentParentGuardians(
    studentId: number
  ): Observable<StudentParentGuardian[]> {

    return this.http.get<StudentParentGuardian[]>(
      `${this.relationshipApiUrl}/student/${studentId}`
    );
  }

  createStudentParentGuardian(
    request: {
      studentId: number;
      parentGuardianId: number;
      relation: string;
      primaryContact: boolean;
      emergencyContact: boolean;
      remarks?: string;
    }
  ): Observable<StudentParentGuardian> {

    return this.http.post<StudentParentGuardian>(
      this.relationshipApiUrl,
      request
    );
  }

  updateStudentParentGuardian(
    id: number,
    request: {
      studentId: number;
      parentGuardianId: number;
      relation: string;
      primaryContact: boolean;
      emergencyContact: boolean;
      remarks?: string;
    }
  ): Observable<StudentParentGuardian> {

    return this.http.put<StudentParentGuardian>(
      `${this.relationshipApiUrl}/${id}`,
      request
    );
  }

  activateStudentParentGuardian(
    id: number
  ): Observable<void> {

    return this.http.patch<void>(
      `${this.relationshipApiUrl}/${id}/activate`,
      {}
    );
  }

  deactivateStudentParentGuardian(
    id: number
  ): Observable<void> {

    return this.http.patch<void>(
      `${this.relationshipApiUrl}/${id}/deactivate`,
      {}
    );
  }
}
