import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { InvoiceReceipt, InvoiceReceiptPage } from './invoices-receipts.model';

@Injectable({ providedIn: 'root' })
export class InvoicesReceiptsService {
  private readonly baseUrl = `${environment.apiUrl}/api/v1/fees/invoices`;

  constructor(private readonly http: HttpClient) {}

  getAll(search = '', page = 0, size = 10): Observable<InvoiceReceiptPage> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (search.trim()) params = params.set('search', search.trim());
    return this.http.get<InvoiceReceiptPage>(this.baseUrl, { params });
  }

  getByPaymentId(paymentId: number): Observable<InvoiceReceipt> {
    return this.http.get<InvoiceReceipt>(`${this.baseUrl}/${paymentId}`);
  }
}
