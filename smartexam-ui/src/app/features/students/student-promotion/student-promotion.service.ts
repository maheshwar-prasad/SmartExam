import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  EligibleStudentResponse,
  StudentPromotionRequest,
  StudentPromotionResponse
} from './student-promotion.model';


@Injectable({
  providedIn: 'root'
})
export class StudentPromotionService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/student-promotions`;


  // =====================================================
  // GET ELIGIBLE STUDENTS
  // =====================================================

  getEligibleStudents(
    academicSessionId: number,
    classRoomId: number,
    sectionId?: number
  ): Observable<EligibleStudentResponse[]> {

    let params = new HttpParams()
      .set(
        'academicSessionId',
        academicSessionId
      )
      .set(
        'classRoomId',
        classRoomId
      );

    if (sectionId !== undefined && sectionId !== null) {

      params = params.set(
        'sectionId',
        sectionId
      );
    }

    return this.http.get<EligibleStudentResponse[]>(
      `${this.apiUrl}/eligible`,
      {
        params
      }
    );
  }


  // =====================================================
  // PROMOTE STUDENTS
  // =====================================================

  promoteStudents(
    request: StudentPromotionRequest
  ): Observable<StudentPromotionResponse> {

    return this.http.post<StudentPromotionResponse>(
      this.apiUrl,
      request
    );
  }
}
