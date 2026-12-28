import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import {
  Course,
  CourseSearchParams,
  CreateCourseRequest,
  PageResponse,
  UpdateCourseRequest
} from '../models/course.model';
import {
  environment
} from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CourseService {

  private readonly http = inject(HttpClient);

 private readonly apiUrl =
        `${environment.apiUrl}/api/v1/courses`;

  getCourses(
    options: CourseSearchParams
  ): Observable<PageResponse<Course>> {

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
        options.sortBy ?? 'name'
      )
      .set(
        'direction',
        options.direction ?? 'asc'
      );

    if (options.search?.trim()) {
      params = params.set(
        'search',
        options.search.trim()
      );
    }

    if (options.courseType) {
      params = params.set(
        'courseType',
        options.courseType
      );
    }

    if (options.status) {
      params = params.set(
        'status',
        options.status
      );
    }

    return this.http.get<PageResponse<Course>>(
      this.apiUrl,
      { params }
    );
  }

  getCourseById(
    id: number,
    organizationId: number
  ): Observable<Course> {

    const params = new HttpParams()
      .set(
        'organizationId',
        String(organizationId)
      );

    return this.http.get<Course>(
      `${this.apiUrl}/${id}`,
      { params }
    );
  }

  createCourse(
    request: CreateCourseRequest
  ): Observable<Course> {

    return this.http.post<Course>(
      this.apiUrl,
      request
    );
  }

  /* updateCourse(
    id: number,
    request: UpdateCourseRequest
  ): Observable<Course> {

    return this.http.put<Course>(
      `${this.apiUrl}/${id}`,
      request
    );
  } */

  updateCourse(
      id: number,
      organizationId: number,
      request: UpdateCourseRequest
    ): Observable<Course> {
    const params = new HttpParams()
        .set(
          'organizationId',
          String(organizationId)
        );
      return this.http.put<Course>(
        `${this.apiUrl}/${id}`,
        request,
        {params}
      );
    }

  deleteCourse(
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
