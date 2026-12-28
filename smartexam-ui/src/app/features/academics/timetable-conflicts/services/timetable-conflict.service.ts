import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../../environments/environment';

import {
  TimetableConflict,
  TimetableConflictSummary
} from '../models/timetable-conflict.model';

@Injectable({
  providedIn: 'root'
})
export class TimetableConflictService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/timetable-conflicts`;

  getConflicts(
    academicSessionId?: number
  ): Observable<TimetableConflict[]> {

    const params: Record<string, number> = {};

    if (academicSessionId) {
      params['academicSessionId'] = academicSessionId;
    }

    return this.http.get<TimetableConflict[]>(
      this.apiUrl,
      { params }
    );
  }

  getConflictSummary(
    academicSessionId?: number
  ): Observable<TimetableConflictSummary> {

    const params: Record<string, number> = {};

    if (academicSessionId) {
      params['academicSessionId'] = academicSessionId;
    }

    return this.http.get<TimetableConflictSummary>(
      `${this.apiUrl}/summary`,
      { params }
    );
  }
}
