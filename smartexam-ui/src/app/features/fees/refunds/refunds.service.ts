import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { FeeRefund, FeeRefundRequest, RefundPage } from './refunds.model';

@Injectable({ providedIn: 'root' })
export class RefundsService {
  private readonly refundUrl = `${environment.apiUrl}/api/v1/fees/refunds`;
  private readonly collectionUrl = `${environment.apiUrl}/api/v1/fees/collections`;

  constructor(private readonly http: HttpClient) {}

  getRefunds(search = '', status = '', page = 0, size = 10): Observable<RefundPage> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (search.trim()) params = params.set('search', search.trim());
    if (status) params = params.set('status', status);
    return this.http.get<RefundPage>(this.refundUrl, { params });
  }

  create(request: FeeRefundRequest): Observable<FeeRefund> {
    return this.http.post<FeeRefund>(this.refundUrl, request);
  }

  approve(id: number, decisionNotes = ''): Observable<FeeRefund> {
    return this.http.patch<FeeRefund>(`${this.refundUrl}/${id}/approve`, { decisionNotes });
  }

  reject(id: number, decisionNotes = ''): Observable<FeeRefund> {
    return this.http.patch<FeeRefund>(`${this.refundUrl}/${id}/reject`, { decisionNotes });
  }

  process(id: number, decisionNotes = ''): Observable<FeeRefund> {
    return this.http.patch<FeeRefund>(`${this.refundUrl}/${id}/process`, { decisionNotes });
  }

  getPaymentHistory(page = 0, size = 100): Observable<any> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<any>(`${this.collectionUrl}/history`, { params });
  }
}
