import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import {
  Injectable,
  inject
} from '@angular/core';

import {
  Observable
} from 'rxjs';

import {
  AcademicYear,
  AcademicYearSearchParams,
  CreateAcademicYearRequest,
  PageResponse,
  UpdateAcademicYearRequest
} from '../models/academic-year.model';

@Injectable({
  providedIn: 'root'
})
export class AcademicYearService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/v1/academic-years';

  getAcademicYears(
    options: AcademicYearSearchParams
  ): Observable<PageResponse<AcademicYear>> {

    let params = new HttpParams()
      .set(
        'organizationId',
        String(options.organizationId)
      )
      .set(
        'page',
        String(options.page ?? 0)
      )
      .set(
        'size',
        String(options.size ?? 10)
      )
      .set(
        'sortBy',
        options.sortBy ?? 'startDate'
      )
      .set(
        'direction',
        options.direction ?? 'desc'
      );

    if (options.search?.trim()) {
      params = params.set(
        'search',
        options.search.trim()
      );
    }

    if (options.status) {
      params = params.set(
        'status',
        options.status
      );
    }

    return this.http.get<PageResponse<AcademicYear>>(
      this.apiUrl,
      { params }
    );
  }

  getAcademicYearById(
    id: number,
    organizationId: number
  ): Observable<AcademicYear> {

    const params = new HttpParams()
      .set(
        'organizationId',
        String(organizationId)
      );

    return this.http.get<AcademicYear>(
      `${this.apiUrl}/${id}`,
      { params }
    );
  }

  createAcademicYear(
    request: CreateAcademicYearRequest
  ): Observable<AcademicYear> {

    return this.http.post<AcademicYear>(
      this.apiUrl,
      request
    );
  }

  updateAcademicYear(
    id: number,
    organizationId: number,
    request: UpdateAcademicYearRequest
  ): Observable<AcademicYear> {

    const params = new HttpParams()
      .set(
        'organizationId',
        String(organizationId)
      );

    return this.http.put<AcademicYear>(
      `${this.apiUrl}/${id}`,
      request,
      { params }
    );
  }

  deleteAcademicYear(
    id: number,
    organizationId: number
  ): Observable<void> {

    const params = new HttpParams()
      .set(
        'organizationId',
        String(organizationId)
      );

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
      { params }
    );
  }
}
