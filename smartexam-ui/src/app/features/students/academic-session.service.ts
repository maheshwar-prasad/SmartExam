import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AcademicSession } from './academic-session.model';

interface AcademicSessionPageResponse {
  content: AcademicSession[];
  totalElements?: number;
  totalPages?: number;
  size?: number;
  number?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AcademicSessionService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/academic-sessions`;

  getAcademicSessions(): Observable<AcademicSession[]> {

    return this.http
      .get<AcademicSession[] | AcademicSessionPageResponse>(
        this.apiUrl
      )
      .pipe(
        map(response => {

          /*
           * Backend returns a simple List
           */
          if (Array.isArray(response)) {
            return response;
          }

          /*
           * Backend returns a paginated response
           */
          if (response?.content) {
            return response.content;
          }

          return [];
        })
      );
  }
}
