import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { FeeFinanceReport } from './finance-reports.model';

@Injectable({ providedIn: 'root' })
export class FinanceReportsService {
  private readonly baseUrl = `${environment.apiUrl}/api/v1/fees/reports`;
  constructor(private readonly http: HttpClient) {}

  getSummary(fromDate: string, toDate: string): Observable<FeeFinanceReport> {
    const params = new HttpParams().set('fromDate', fromDate).set('toDate', toDate);
    return this.http.get<FeeFinanceReport>(`${this.baseUrl}/summary`, { params });
  }
}
