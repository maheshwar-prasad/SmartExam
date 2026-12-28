import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  PageResponse,
  StudentEnrollmentRecord,
  StudentEnrollmentRequest
} from './student-enrollment.model';

@Injectable({
  providedIn: 'root'
})
export class StudentEnrollmentService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/student-enrollments`;


  // =====================================================
  // GET ALL / PAGE
  // =====================================================

  getEnrollments(
    page: number = 0,
    size: number = 10
  ): Observable<PageResponse<StudentEnrollmentRecord>> {

    return this.http.get<
      PageResponse<StudentEnrollmentRecord>
    >(
      `${this.apiUrl}/page?page=${page}&size=${size}`
    );
  }


  // =====================================================
  // GET BY ID
  // =====================================================

  getEnrollmentById(
    id: number
  ): Observable<StudentEnrollmentRecord> {

    return this.http.get<StudentEnrollmentRecord>(
      `${this.apiUrl}/${id}`
    );
  }


  // =====================================================
  // CREATE
  // =====================================================

  createEnrollment(
    request: StudentEnrollmentRequest
  ): Observable<StudentEnrollmentRecord> {

    return this.http.post<StudentEnrollmentRecord>(
      this.apiUrl,
      request
    );
  }


  // =====================================================
  // UPDATE
  // =====================================================

  updateEnrollment(
    id: number,
    request: StudentEnrollmentRequest
  ): Observable<StudentEnrollmentRecord> {

    return this.http.put<StudentEnrollmentRecord>(
      `${this.apiUrl}/${id}`,
      request
    );
  }


  // =====================================================
  // DELETE
  // =====================================================

  deleteEnrollment(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }


  // =====================================================
  // ACTIVATE
  // =====================================================

  activateEnrollment(
    id: number
  ): Observable<StudentEnrollmentRecord> {

    return this.http.patch<StudentEnrollmentRecord>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  // =====================================================
  // DEACTIVATE
  // =====================================================

  deactivateEnrollment(
    id: number
  ): Observable<StudentEnrollmentRecord> {

    return this.http.patch<StudentEnrollmentRecord>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }

}
