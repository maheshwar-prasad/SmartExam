import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  environment
} from '../../../../../environments/environment';
import {
  GradingSystem,
  GradingSystemRequest
} from '../models/grading-system.model';

@Injectable({
  providedIn: 'root'
})
export class GradingSystemService {
  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/grading-systems`;

  constructor(private readonly http: HttpClient) {}

  create(request: GradingSystemRequest): Observable<GradingSystem> {
    return this.http.post<GradingSystem>(this.apiUrl, request);
  }

  update(
    id: number,
    request: GradingSystemRequest
  ): Observable<GradingSystem> {
    return this.http.put<GradingSystem>(`${this.apiUrl}/${id}`, request);
  }

  getAll(): Observable<GradingSystem[]> {
    return this.http.get<GradingSystem[]>(this.apiUrl);
  }

  getById(id: number): Observable<GradingSystem> {
    return this.http.get<GradingSystem>(`${this.apiUrl}/${id}`);
  }

  getByOrganization(organizationId: number): Observable<GradingSystem[]> {
    return this.http.get<GradingSystem[]>(
      `${this.apiUrl}/organization/${organizationId}`
    );
  }

  getActiveByOrganization(
    organizationId: number
  ): Observable<GradingSystem[]> {
    return this.http.get<GradingSystem[]>(
      `${this.apiUrl}/organization/${organizationId}/active`
    );
  }

  activate(id: number): Observable<GradingSystem> {
    return this.http.patch<GradingSystem>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }

  deactivate(id: number): Observable<GradingSystem> {
    return this.http.patch<GradingSystem>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
