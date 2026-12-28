import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  FeeCategory, FeeCategoryRequest, PageResponse
} from './fee-category.model';

@Injectable({ providedIn: 'root' })
export class FeeCategoryService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/v1/fees/categories`;

  getPage(page = 0, size = 20, sortBy = 'name', direction = 'asc'):
    Observable<PageResponse<FeeCategory>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('direction', direction);
    return this.http.get<PageResponse<FeeCategory>>(this.apiUrl, { params });
  }

  getById(id: number): Observable<FeeCategory> {
    return this.http.get<FeeCategory>(`${this.apiUrl}/${id}`);
  }

  create(request: FeeCategoryRequest): Observable<FeeCategory> {
    return this.http.post<FeeCategory>(this.apiUrl, request);
  }

  update(id: number, request: FeeCategoryRequest): Observable<FeeCategory> {
    return this.http.put<FeeCategory>(`${this.apiUrl}/${id}`, request);
  }

  activate(id: number): Observable<unknown> {
    return this.http.patch(`${this.apiUrl}/${id}/activate`, {});
  }

  deactivate(id: number): Observable<unknown> {
    return this.http.patch(`${this.apiUrl}/${id}/deactivate`, {});
  }
}
