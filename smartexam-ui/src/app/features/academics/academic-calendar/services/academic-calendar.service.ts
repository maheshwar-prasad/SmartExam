import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  AcademicCalendar,
  AcademicCalendarRequest
} from '../models/academic-calendar.model';

import {
  environment
} from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AcademicCalendarService {

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/academic-calendars`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<AcademicCalendar[]> {
    return this.http.get<AcademicCalendar[]>(this.apiUrl);
  }

  getById(id: number): Observable<AcademicCalendar> {
    return this.http.get<AcademicCalendar>(`${this.apiUrl}/${id}`);
  }

  getByOrganization(
    organizationId: number
  ): Observable<AcademicCalendar[]> {
    return this.http.get<AcademicCalendar[]>(
      `${this.apiUrl}/organization/${organizationId}`
    );
  }

  getActiveByOrganization(
    organizationId: number
  ): Observable<AcademicCalendar[]> {
    return this.http.get<AcademicCalendar[]>(
      `${this.apiUrl}/organization/${organizationId}/active`
    );
  }

  getBySession(
    sessionId: number
  ): Observable<AcademicCalendar[]> {
    return this.http.get<AcademicCalendar[]>(
      `${this.apiUrl}/session/${sessionId}`
    );
  }

  getByDateRange(
    organizationId: number,
    startDate: string,
    endDate: string
  ): Observable<AcademicCalendar[]> {
    const params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);

    return this.http.get<AcademicCalendar[]>(
      `${this.apiUrl}/organization/${organizationId}/date-range`,
      { params }
    );
  }

  getByEventType(
    organizationId: number,
    eventType: string
  ): Observable<AcademicCalendar[]> {
    return this.http.get<AcademicCalendar[]>(
      `${this.apiUrl}/organization/${organizationId}/event-type/${eventType}`
    );
  }

  create(
    request: AcademicCalendarRequest
  ): Observable<AcademicCalendar> {
    return this.http.post<AcademicCalendar>(this.apiUrl, request);
  }

  update(
    id: number,
    request: AcademicCalendarRequest
  ): Observable<AcademicCalendar> {
    return this.http.put<AcademicCalendar>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  activate(id: number): Observable<AcademicCalendar> {
    return this.http.patch<AcademicCalendar>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }

  deactivate(id: number): Observable<AcademicCalendar> {
    return this.http.patch<AcademicCalendar>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
