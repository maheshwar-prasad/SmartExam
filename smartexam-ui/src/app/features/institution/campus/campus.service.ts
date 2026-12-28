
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
} from '../../../../environments/environment';

import {
  Campus,
  CampusCreateRequest,
  CampusUpdateRequest
} from './campus.model';


@Injectable({
  providedIn: 'root'
})
export class CampusService {


  // =========================================================
  // DEPENDENCIES
  // =========================================================

  private readonly http =
    inject(HttpClient);


  // =========================================================
  // API URL
  // =========================================================

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/campuses`;


  // =========================================================
  // CREATE CAMPUS
  // POST /api/v1/campuses
  // =========================================================

  create(
    request: CampusCreateRequest
  ): Observable<Campus> {

    return this.http.post<Campus>(
      this.apiUrl,
      request
    );

  }


  // =========================================================
  // UPDATE CAMPUS
  // PUT /api/v1/campuses/{id}
  // =========================================================

  update(
    id: number,
    request: CampusUpdateRequest
  ): Observable<Campus> {

    return this.http.put<Campus>(
      `${this.apiUrl}/${id}`,
      request
    );

  }


  // =========================================================
  // GET CAMPUS BY ID
  // GET /api/v1/campuses/{id}
  // =========================================================

  getById(
    id: number
  ): Observable<Campus> {

    return this.http.get<Campus>(
      `${this.apiUrl}/${id}`
    );

  }


  // =========================================================
  // GET ALL CAMPUSES
  // GET /api/v1/campuses
  //
  // Backend response:
  //
  // [
  //   { id: 1, name: 'Main Campus' },
  //   { id: 2, name: 'Head Campus' },
  //   { id: 3, name: 'ACB' }
  // ]
  // =========================================================

  getCampuses(): Observable<Campus[]> {

    const params = new HttpParams()
      .set('page', 0)
      .set('size', 20)
      .set('sortBy', 'name')
      .set('direction', 'asc');

    return this.http.get<Campus[]>(
      this.apiUrl,
      { params }
    );

  }


  // =========================================================
  // DELETE CAMPUS
  // DELETE /api/v1/campuses/{id}
  // =========================================================

  deleteCampus(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );

  }


  // =========================================================
  // DELETE ALIAS
  // =========================================================

  delete(
    id: number
  ): Observable<void> {

    return this.deleteCampus(id);

  }


  // =========================================================
  // ACTIVATE CAMPUS
  // PATCH /api/v1/campuses/{id}/activate
  // =========================================================

  activateCampus(
    id: number
  ): Observable<Campus> {

    return this.http.patch<Campus>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );

  }


  // =========================================================
  // DEACTIVATE CAMPUS
  // PATCH /api/v1/campuses/{id}/deactivate
  // =========================================================

  deactivateCampus(
    id: number
  ): Observable<Campus> {

    return this.http.patch<Campus>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );

  }

}
