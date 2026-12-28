
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  StudentAttendance,
  StudentAttendanceRequest
} from '../models/student-attendance.model';

@Injectable({
  providedIn: 'root'
})
export class StudentAttendanceService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/attendance`;

  getById(id: number): Observable<StudentAttendance> {
    return this.http.get<StudentAttendance>(
      `${this.apiUrl}/${id}`
    );
  }

  getAttendance(): Observable<StudentAttendance[]> {
    return this.http.get<StudentAttendance[]>(
      this.apiUrl
    );
  }

  markAttendance(
    request: StudentAttendanceRequest
  ): Observable<StudentAttendance> {
    return this.http.post<StudentAttendance>(
      this.apiUrl,
      request
    );
  }

  updateAttendance(
    id: number,
    request: StudentAttendanceRequest
  ): Observable<StudentAttendance> {
    return this.http.put<StudentAttendance>(
      `${this.apiUrl}/${id}`,
      request
    );
  }
}
