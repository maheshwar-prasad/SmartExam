import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  FeeStructure, FeeStructureRequest, PageResponse, LookupOption
} from './fee-structure.model';

@Injectable({ providedIn: 'root' })
export class FeeStructureService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/v1/fees/structures`;

  getPage(page = 0, size = 20, sortBy = 'name', direction = 'asc'):
    Observable<PageResponse<FeeStructure>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('direction', direction);
    return this.http.get<PageResponse<FeeStructure>>(this.apiUrl, { params });
  }

  getById(id: number): Observable<FeeStructure> {
    return this.http.get<FeeStructure>(`${this.apiUrl}/${id}`);
  }

  create(request: FeeStructureRequest): Observable<FeeStructure> {
    return this.http.post<FeeStructure>(this.apiUrl, request);
  }

  update(id: number, request: FeeStructureRequest): Observable<FeeStructure> {
    return this.http.put<FeeStructure>(`${this.apiUrl}/${id}`, request);
  }

  activate(id: number): Observable<unknown> {
    return this.http.patch(`${this.apiUrl}/${id}/activate`, {});
  }

  deactivate(id: number): Observable<unknown> {
    return this.http.patch(`${this.apiUrl}/${id}/deactivate`, {});
  }

  // These lookup endpoints follow the existing services supplied with the project.
  getAcademicSessions(): Observable<LookupOption[] | { content: LookupOption[] }> {
    return this.http.get<LookupOption[] | { content: LookupOption[] }>(
      `${environment.apiUrl}/api/v1/academic-sessions`
    );
  }

  getClassRooms(): Observable<LookupOption[]> {
    return this.http.get<LookupOption[]>(
      `${environment.apiUrl}/api/v1/classrooms`
    );
  }

  getFeeCategories(page = 0, size = 100): Observable<PageResponse<LookupOption>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<LookupOption>>(
      `${environment.apiUrl}/api/v1/fees/categories`, { params }
    );
  }
}
