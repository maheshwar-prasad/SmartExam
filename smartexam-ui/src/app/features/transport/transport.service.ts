import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { TransportReport, TransportRow } from './transport.model';

@Injectable({providedIn:'root'})
export class TransportService {
  private http=inject(HttpClient);
  private base=`${environment.apiUrl}/api/v1/transport`;
  list(section:string){return this.http.get<TransportRow[]>(`${this.base}/${section}`);}
  save(section:string,data:any,id?:number){return id?this.http.put<TransportRow>(`${this.base}/${section}/${id}`,data):this.http.post<TransportRow>(`${this.base}/${section}`,data);}
  remove(section:string,id:number){return this.http.delete<void>(`${this.base}/${section}/${id}`);}
  report(){return this.http.get<TransportReport>(`${this.base}/reports/summary`);}
  payFee(id:number,data:any){return this.http.post(`${this.base}/fees/${id}/payments`,data);}
}
