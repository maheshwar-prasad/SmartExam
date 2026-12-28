
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  environment
} from '../../../../../environments/environment';

import {
  TimetableConfigurationRequest,
  TimetableConfigurationResponse
} from '../models/timetable-configuration.model';

@Injectable({
  providedIn: 'root'
})
export class TimetableConfigurationService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/timetable-configurations`;

  saveConfiguration(
    request: TimetableConfigurationRequest
  ): Observable<TimetableConfigurationResponse> {

    return this.http.post<TimetableConfigurationResponse>(
      this.apiUrl,
      request
    );
  }

  getByAcademicSession(
    academicSessionId: number
  ): Observable<TimetableConfigurationResponse> {

    return this.http.get<TimetableConfigurationResponse>(
      `${this.apiUrl}/academic-session/${academicSessionId}`
    );
  }

  getById(
    id: number
  ): Observable<TimetableConfigurationResponse> {

    return this.http.get<TimetableConfigurationResponse>(
      `${this.apiUrl}/${id}`
    );
  }
}
