import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  DiscountScholarship, DiscountScholarshipRequest, EnrollmentOption,
  FeeStructureOption, PageResponse
} from './discount-scholarships.model';

@Injectable({ providedIn: 'root' })
export class DiscountScholarshipsService {
  private readonly baseUrl = `${environment.apiUrl}/api/v1/fees/concessions`;
  private readonly enrollmentUrl = `${environment.apiUrl}/api/v1/student-enrollments`;
  private readonly structureUrl = `${environment.apiUrl}/api/v1/fees/structures`;

  constructor(private readonly http: HttpClient) {}

  getAll(search = '', status = '', page = 0, size = 10): Observable<PageResponse<DiscountScholarship>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (search.trim()) params = params.set('search', search.trim());
    if (status) params = params.set('status', status);
    return this.http.get<PageResponse<DiscountScholarship>>(this.baseUrl, { params });
  }

  create(request: DiscountScholarshipRequest): Observable<DiscountScholarship> {
    return this.http.post<DiscountScholarship>(this.baseUrl, request);
  }

  update(id: number, request: DiscountScholarshipRequest): Observable<DiscountScholarship> {
    return this.http.put<DiscountScholarship>(`${this.baseUrl}/${id}`, request);
  }

  approve(id: number, decisionNotes = ''): Observable<DiscountScholarship> {
    return this.http.patch<DiscountScholarship>(`${this.baseUrl}/${id}/approve`, { decisionNotes });
  }

  reject(id: number, decisionNotes = ''): Observable<DiscountScholarship> {
    return this.http.patch<DiscountScholarship>(`${this.baseUrl}/${id}/reject`, { decisionNotes });
  }

  getEnrollments(): Observable<any[]> {
    return this.http.get<any[]>(this.enrollmentUrl);
  }

  getFeeStructures(): Observable<any> {
    return this.http.get<any>(this.structureUrl, { params: new HttpParams().set('page', 0).set('size', 100) });
  }
}
