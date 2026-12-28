import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  FeeDueRow, FeeDuesPreview, GenerateFeeDuesRequest, GenerateFeeDuesResult
} from './fee-dues.model';

@Injectable({ providedIn: 'root' })
export class FeeDuesService {
  private readonly baseUrl = `${environment.apiUrl}/api/v1/fees/dues`;
  private readonly sessionsUrl = `${environment.apiUrl}/api/v1/academic-sessions`;

  constructor(private readonly http: HttpClient) {}

  getAcademicSessions(): Observable<any> {
    return this.http.get<any>(this.sessionsUrl);
  }

  preview(request: GenerateFeeDuesRequest): Observable<FeeDuesPreview> {
    return this.http.post<FeeDuesPreview>(`${this.baseUrl}/preview`, request);
  }

  generate(request: GenerateFeeDuesRequest): Observable<GenerateFeeDuesResult> {
    return this.http.post<GenerateFeeDuesResult>(`${this.baseUrl}/generate`, request);
  }

  getDues(academicSessionId: number, billingMonth: string): Observable<FeeDueRow[]> {
    const params = new HttpParams()
      .set('academicSessionId', academicSessionId)
      .set('billingMonth', billingMonth);
    return this.http.get<FeeDueRow[]>(this.baseUrl, { params });
  }
}
