import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { HostelReport, HostelRow } from './hostel.model';

@Injectable({ providedIn: 'root' })
export class HostelService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/v1/hostel`;

  list(section: string) {
    return this.http.get<HostelRow[]>(`${this.baseUrl}/${section}`);
  }

  save(section: string, payload: any, id?: number) {
    const url = `${this.baseUrl}/${section}`;
    return id
      ? this.http.put<HostelRow>(`${url}/${id}`, payload)
      : this.http.post<HostelRow>(url, payload);
  }

  deactivate(section: string, id: number) {
    return this.http.delete<void>(`${this.baseUrl}/${section}/${id}`);
  }

  checkout(id: number) {
    return this.http.post<HostelRow>(`${this.baseUrl}/allocation/${id}/checkout`, {});
  }

  payFee(id: number, payload: any) {
    return this.http.post(`${this.baseUrl}/fees/${id}/payments`, payload);
  }

  paymentHistory(feeId: number) {
    return this.http.get<HostelRow[]>(`${this.baseUrl}/fees/${feeId}/payments`);
  }

  listStudents() {
    return this.http.get<any>(`${environment.apiUrl}/api/v1/students/page?page=0&size=500`);
  }

  report() {
    return this.http.get<HostelReport>(`${this.baseUrl}/reports/summary`);
  }
}
