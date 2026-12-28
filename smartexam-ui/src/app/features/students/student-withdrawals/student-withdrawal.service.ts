import {
  Injectable,
  inject
} from '@angular/core';

import {
  HttpClient
} from '@angular/common/http';

import {
  Observable
} from 'rxjs';

import {
  environment
} from '../../../../environments/environment';

import {
  StudentWithdrawal,
  StudentWithdrawalRequest,
  PageResponse
} from './student-withdrawal.model';


@Injectable({
  providedIn: 'root'
})
export class StudentWithdrawalService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/student-withdrawals`;


  // =====================================================
  // CREATE
  // =====================================================

  create(
    request: StudentWithdrawalRequest
  ): Observable<StudentWithdrawal> {

    return this.http.post<StudentWithdrawal>(
      this.apiUrl,
      request
    );
  }


  // =====================================================
  // UPDATE
  // =====================================================

  update(
    id: number,
    request: StudentWithdrawalRequest
  ): Observable<StudentWithdrawal> {

    return this.http.put<StudentWithdrawal>(
      `${this.apiUrl}/${id}`,
      request
    );
  }


  // =====================================================
  // GET BY ID
  // =====================================================

  getById(
    id: number
  ): Observable<StudentWithdrawal> {

    return this.http.get<StudentWithdrawal>(
      `${this.apiUrl}/${id}`
    );
  }


  // =====================================================
  // GET ALL
  // =====================================================

  getAll(
    page: number = 0,
    size: number = 20
  ): Observable<PageResponse<StudentWithdrawal>> {

    return this.http.get<PageResponse<StudentWithdrawal>>(
      `${this.apiUrl}?page=${page}&size=${size}`
    );
  }


  // =====================================================
  // ACTIVATE
  // =====================================================

  activate(
    id: number
  ): Observable<void> {

    return this.http.patch<void>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  // =====================================================
  // DEACTIVATE
  // =====================================================

  deactivate(
    id: number
  ): Observable<void> {

    return this.http.patch<void>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }
}
