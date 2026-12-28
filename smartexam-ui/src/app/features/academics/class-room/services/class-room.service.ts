import {
  Injectable,
  inject
} from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import {
  Observable
} from 'rxjs';

import {
  environment
} from '../../../../../environments/environment';

import {
  ClassRoom,
  ClassRoomRequest,
  ClassRoomUpdateRequest,
  ClassRoomSearchRequest,
  ClassRoomPageResponse
} from '../models/class-room.model';


@Injectable({
  providedIn: 'root'
})
export class ClassRoomService {

  private readonly http =
    inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/classrooms`;


  // =========================================================
  // GET ALL
  // =========================================================

  getClassRooms(): Observable<ClassRoom[]> {

    return this.http.get<ClassRoom[]>(
      this.apiUrl
    );
  }


  // =========================================================
  // GET BY ID
  // =========================================================

  getClassRoomById(
    id: number
  ): Observable<ClassRoom> {

    return this.http.get<ClassRoom>(
      `${this.apiUrl}/${id}`
    );
  }


  // =========================================================
  // GET PAGE
  // =========================================================

  getClassRoomsPage(
    page: number = 0,
    size: number = 10,
    sortBy: string = 'displayOrder',
    direction: 'ASC' | 'DESC' = 'ASC'
  ): Observable<ClassRoomPageResponse> {

    const params =
      new HttpParams()
        .set('page', page)
        .set('size', size)
        .set('sortBy', sortBy)
        .set('direction', direction);

    return this.http.get<ClassRoomPageResponse>(
      `${this.apiUrl}/page`,
      {
        params
      }
    );
  }


  // =========================================================
  // SEARCH
  // =========================================================

  searchClassRooms(
    request: ClassRoomSearchRequest
  ): Observable<ClassRoomPageResponse> {

    return this.http.post<ClassRoomPageResponse>(
      `${this.apiUrl}/search`,
      request
    );
  }


  // =========================================================
  // CREATE
  // =========================================================

  createClassRoom(
    request: ClassRoomRequest
  ): Observable<ClassRoom> {

    return this.http.post<ClassRoom>(
      this.apiUrl,
      request
    );
  }


  // =========================================================
  // UPDATE
  // =========================================================

  updateClassRoom(
    id: number,
    request: ClassRoomUpdateRequest
  ): Observable<ClassRoom> {

    return this.http.put<ClassRoom>(
      `${this.apiUrl}/${id}`,
      request
    );
  }


  // =========================================================
  // ACTIVATE
  // =========================================================

  activateClassRoom(
    id: number
  ): Observable<ClassRoom> {

    return this.http.patch<ClassRoom>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  // =========================================================
  // DEACTIVATE
  // =========================================================

  deactivateClassRoom(
    id: number
  ): Observable<ClassRoom> {

    return this.http.patch<ClassRoom>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }


  // =========================================================
  // DELETE
  // =========================================================

  deleteClassRoom(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

}
