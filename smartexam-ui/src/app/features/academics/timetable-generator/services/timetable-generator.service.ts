import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

import {
  TimetableGenerationRequest,
  TimetableGenerationResponse
} from '../models/timetable-generation.model';

@Injectable({
  providedIn: 'root'
})
export class TimetableGeneratorService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/timetable-generator`;

  generatePreview(
    request: TimetableGenerationRequest
  ): Observable<TimetableGenerationResponse> {
    return this.http.post<TimetableGenerationResponse>(
      `${this.apiUrl}/preview`,
      request
    );
  }

  publishTimetable(
    request: TimetableGenerationRequest
  ): Observable<TimetableGenerationResponse> {
    return this.http.post<TimetableGenerationResponse>(
      `${this.apiUrl}/publish`,
      request
    );
  }
}
