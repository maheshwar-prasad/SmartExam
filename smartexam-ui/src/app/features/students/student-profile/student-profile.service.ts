import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { StudentProfileResponse } from './student-profile.model';

@Injectable({
  providedIn: 'root'
})
export class StudentProfileService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/student-profiles`;

  getStudentProfile(studentId: number): Observable<StudentProfileResponse> {
    return this.http.get<StudentProfileResponse>(
      `${this.apiUrl}/${studentId}`
    );
  }
}
