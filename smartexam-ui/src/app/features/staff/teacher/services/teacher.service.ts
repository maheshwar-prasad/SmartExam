import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../../environments/environment';

import {
  Teacher,
  TeacherRequest,
  TeacherUpdateRequest,
  TeacherSearchRequest,
  TeacherPhotoResponse,
  PageResponse
} from '../models/teacher.model';

@Injectable({
  providedIn: 'root'
})
export class TeacherService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/teachers`;


  // ============================================================
  // GET ALL
  // ============================================================

  getTeachers(): Observable<Teacher[]> {

    return this.http.get<Teacher[]>(
      this.apiUrl
    );
  }


  // ============================================================
  // GET BY ID
  // ============================================================

  getTeacherById(
    id: number
  ): Observable<Teacher> {

    return this.http.get<Teacher>(
      `${this.apiUrl}/${id}`
    );
  }


  // ============================================================
  // PAGE
  // ============================================================

  getTeachersPage(
    page: number = 0,
    size: number = 10,
    sortBy: string = 'id',
    direction: 'ASC' | 'DESC' = 'DESC'
  ): Observable<PageResponse<Teacher>> {

    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('direction', direction);

    return this.http.get<PageResponse<Teacher>>(
      `${this.apiUrl}/page`,
      { params }
    );
  }


  // ============================================================
  // SEARCH
  // ============================================================

    searchTeachers(
      request: TeacherSearchRequest
    ): Observable<PageResponse<Teacher>> {

      return this.http.post<PageResponse<Teacher>>(
        `${this.apiUrl}/search`,
        request
      );
    }


  // ============================================================
  // CREATE
  // ============================================================

  createTeacher(
    request: TeacherRequest
  ): Observable<Teacher> {

    return this.http.post<Teacher>(
      this.apiUrl,
      request
    );
  }


  // ============================================================
  // UPDATE
  // ============================================================

  updateTeacher(
    id: number,
    request: TeacherUpdateRequest
  ): Observable<Teacher> {

    return this.http.put<Teacher>(
      `${this.apiUrl}/${id}`,
      request
    );
  }


  // ============================================================
  // ACTIVATE
  // ============================================================

  activateTeacher(
    id: number
  ): Observable<Teacher> {

    return this.http.patch<Teacher>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  // ============================================================
  // DEACTIVATE
  // ============================================================

  deactivateTeacher(
    id: number
  ): Observable<Teacher> {

    return this.http.patch<Teacher>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }


  // ============================================================
  // DELETE TEACHER
  // ============================================================

  deleteTeacher(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }


  // ============================================================
  // UPLOAD PHOTO
  // ============================================================

  uploadPhoto(
    teacherId: number,
    file: File
  ): Observable<TeacherPhotoResponse> {

    const formData = new FormData();

    formData.append(
      'photo',
      file,
      file.name
    );

    return this.http.post<TeacherPhotoResponse>(
      `${this.apiUrl}/${teacherId}/photo`,
      formData
    );
  }


  // ============================================================
  // DELETE PHOTO
  // ============================================================

  deletePhoto(
    teacherId: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${teacherId}/photo`
    );
  }
}
