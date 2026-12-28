import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  EligibleTransferStudent,
  StudentTransferRequest,
  StudentTransferResponse
} from './student-transfer.model';


@Injectable({
  providedIn: 'root'
})
export class StudentTransferService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/student-transfers`;


  getEligibleStudents(
    academicSessionId: number,
    classRoomId: number,
    sectionId?: number
  ): Observable<EligibleTransferStudent[]> {

    let params = new HttpParams()
      .set('academicSessionId', academicSessionId)
      .set('classRoomId', classRoomId);

    if (sectionId !== undefined && sectionId !== null) {
      params = params.set('sectionId', sectionId);
    }

    return this.http.get<EligibleTransferStudent[]>(
      `${this.apiUrl}/eligible`,
      { params }
    );
  }


  transferStudent(
    request: StudentTransferRequest
  ): Observable<StudentTransferResponse> {

    return this.http.post<StudentTransferResponse>(
      this.apiUrl,
      request
    );
  }


  getById(
    id: number
  ): Observable<StudentTransferResponse> {

    return this.http.get<StudentTransferResponse>(
      `${this.apiUrl}/${id}`
    );
  }


  getByStudentId(
    studentId: number
  ): Observable<StudentTransferResponse[]> {

    return this.http.get<StudentTransferResponse[]>(
      `${this.apiUrl}/student/${studentId}`
    );
  }
}
