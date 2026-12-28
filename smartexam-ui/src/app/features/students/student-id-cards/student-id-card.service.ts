import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  StudentIdCard,
  StudentIdCardGenerateRequest,
  StudentIdCardBulkRequest,
  StudentIdCardBulkResponse
} from './student-id-card.model';


@Injectable({
  providedIn: 'root'
})
export class StudentIdCardService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/student-id-cards`;


  // ============================================================
  // Get cards by student
  // ============================================================

  getByStudentId(
    studentId: number
  ): Observable<StudentIdCard[]> {

    return this.http.get<StudentIdCard[]>(
      `${this.apiUrl}/student/${studentId}`
    );
  }


  // ============================================================
  // Get card by ID
  // ============================================================

  getById(
    id: number
  ): Observable<StudentIdCard> {

    return this.http.get<StudentIdCard>(
      `${this.apiUrl}/${id}`
    );
  }


  // ============================================================
  // Generate single ID card
  // ============================================================

  generate(
    studentId: number,
    request: StudentIdCardGenerateRequest
  ): Observable<StudentIdCard> {

    return this.http.post<StudentIdCard>(
      `${this.apiUrl}/student/${studentId}/generate`,
      request
    );
  }


  // ============================================================
  // Generate bulk ID cards
  // ============================================================

  generateBulk(
    request: StudentIdCardBulkRequest
  ): Observable<StudentIdCardBulkResponse> {

    return this.http.post<StudentIdCardBulkResponse>(
      `${this.apiUrl}/bulk/generate`,
      request
    );
  }


  // ============================================================
  // Download ID card
  // ============================================================

  download(
    id: number
  ): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/${id}/download`,
      {
        responseType: 'blob'
      }
    );
  }


  // ============================================================
  // Activate
  // ============================================================

  activate(
    id: number
  ): Observable<void> {

    return this.http.patch<void>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  // ============================================================
  // Deactivate
  // ============================================================

  deactivate(
    id: number
  ): Observable<void> {

    return this.http.patch<void>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }
}
