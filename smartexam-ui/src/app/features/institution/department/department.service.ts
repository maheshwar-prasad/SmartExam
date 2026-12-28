import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Department,
  DepartmentRequest
} from './department.model';

import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/departments`;

  getDepartments(): Observable<Department[]> {
    console.log(
      'Department API URL:',
      this.apiUrl
    );

    return this.http.get<Department[]>(
      this.apiUrl
    );
  }

  getDepartmentById(id: number): Observable<Department> {
    return this.http.get<Department>(
      `${this.apiUrl}/${id}`
    );
  }

  createDepartment(
    request: DepartmentRequest
  ): Observable<Department> {
    return this.http.post<Department>(
      this.apiUrl,
      request
    );
  }

  updateDepartment(
    id: number,
    request: DepartmentRequest
  ): Observable<Department> {
    return this.http.put<Department>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  deleteDepartment(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  activateDepartment(id: number): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }

  deactivateDepartment(id: number): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }
}
