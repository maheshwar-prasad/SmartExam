import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  BulkAssignmentRequest,
  EligibleStudent,
  FeeStructureOption,
  LookupOption,
  StudentFeeAssignment
} from './fee-assignment.model';

@Injectable({ providedIn: 'root' })
export class FeeAssignmentService {
  private readonly baseUrl = `${environment.apiUrl}/api/v1/fees/assignments`;
  private readonly structuresUrl = `${environment.apiUrl}/api/v1/fees/structures`;
  private readonly sessionsUrl = `${environment.apiUrl}/api/v1/academic-sessions`;
  private readonly classroomsUrl = `${environment.apiUrl}/api/v1/classrooms`;
  private readonly sectionsUrl = `${environment.apiUrl}/api/v1/sections`;

  constructor(private readonly http: HttpClient) {}

  getAcademicSessions(): Observable<any> {
    return this.http.get<any>(this.sessionsUrl);
  }

  getClassRooms(): Observable<any> {
    return this.http.get<any>(this.classroomsUrl);
  }

  getSections(): Observable<any> {
    return this.http.get<any>(this.sectionsUrl);
  }

  getEligibleStudents(
    academicSessionId: number,
    classRoomId: number,
    sectionId?: number | null
  ): Observable<EligibleStudent[]> {
    let params = new HttpParams()
      .set('academicSessionId', academicSessionId)
      .set('classRoomId', classRoomId);
    if (sectionId != null) params = params.set('sectionId', sectionId);
    return this.http.get<EligibleStudent[]>(`${this.baseUrl}/eligible`, { params });
  }

  getFeeStructures(): Observable<any> {
    return this.http.get<any>(this.structuresUrl, {
      params: new HttpParams().set('page', 0).set('size', 200)
    });
  }

  getAssignments(): Observable<StudentFeeAssignment[]> {
    return this.http.get<StudentFeeAssignment[]>(this.baseUrl);
  }

  assign(request: BulkAssignmentRequest): Observable<StudentFeeAssignment[]> {
    return this.http.post<StudentFeeAssignment[]>(`${this.baseUrl}/bulk`, request);
  }
}
