import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  CollectFeeRequest,
  FeePaymentReceipt,
  OutstandingFeeDue,
  FeePaymentHistoryPage
} from './collect-fees.model';

@Injectable({ providedIn: 'root' })
export class CollectFeesService {
  private readonly baseUrl = `${environment.apiUrl}/api/v1/fees/collections`;

  constructor(private readonly http: HttpClient) {}

  getOutstandingDues(search = ''): Observable<OutstandingFeeDue[]> {
    const params = new HttpParams().set('search', search);
    return this.http.get<OutstandingFeeDue[]>(`${this.baseUrl}/dues`, { params });
  }

  collect(request: CollectFeeRequest): Observable<FeePaymentReceipt> {
    return this.http.post<FeePaymentReceipt>(this.baseUrl, request);
  }

  getReceipt(paymentId: number): Observable<FeePaymentReceipt> {
    return this.http.get<FeePaymentReceipt>(`${this.baseUrl}/${paymentId}/receipt`);
  }
  getPaymentHistory(
    search = '',
    fromDate = '',
    toDate = '',
    method = '',
    page = 0,
    size = 10
  ): Observable<FeePaymentHistoryPage> {

    let params = new HttpParams()
      .set('page', page)
      .set('size', size);

    if (search.trim()) params = params.set('search', search.trim());
    if (fromDate) params = params.set('fromDate', fromDate);
    if (toDate) params = params.set('toDate', toDate);
    if (method) params = params.set('method', method);

    return this.http.get<FeePaymentHistoryPage>(
      `${this.baseUrl}/history`,
      { params }
    );
  }

}
