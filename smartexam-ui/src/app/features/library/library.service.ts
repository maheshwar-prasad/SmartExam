import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { LibraryBook, LibraryCategory, LibraryFine, LibraryLoan, LibraryPerson, LibraryReport, LibraryReservation } from './library.model';

@Injectable({providedIn:'root'})
export class LibraryService {
  private readonly http=inject(HttpClient);
  private readonly base=`${environment.apiUrl}/api/v1/library`;
  books(search=''){return this.http.get<LibraryBook[]>(`${this.base}/books`,{params:new HttpParams().set('search',search)});}
  saveBook(body:unknown,id?:number){return id?this.http.put<LibraryBook>(`${this.base}/books/${id}`,body):this.http.post<LibraryBook>(`${this.base}/books`,body);}
  deleteBook(id:number){return this.http.delete<void>(`${this.base}/books/${id}`);}
  categories(){return this.http.get<LibraryCategory[]>(`${this.base}/categories`);}
  saveCategory(body:unknown,id?:number){return id?this.http.put<LibraryCategory>(`${this.base}/categories/${id}`,body):this.http.post<LibraryCategory>(`${this.base}/categories`,body);}
  deleteCategory(id:number){return this.http.delete<void>(`${this.base}/categories/${id}`);}
  authors(){return this.http.get<LibraryPerson[]>(`${this.base}/authors`);}
  saveAuthor(body:unknown,id?:number){return id?this.http.put<LibraryPerson>(`${this.base}/authors/${id}`,body):this.http.post<LibraryPerson>(`${this.base}/authors`,body);}
  deleteAuthor(id:number){return this.http.delete<void>(`${this.base}/authors/${id}`);}
  publishers(){return this.http.get<LibraryPerson[]>(`${this.base}/publishers`);}
  savePublisher(body:unknown,id?:number){return id?this.http.put<LibraryPerson>(`${this.base}/publishers/${id}`,body):this.http.post<LibraryPerson>(`${this.base}/publishers`,body);}
  deletePublisher(id:number){return this.http.delete<void>(`${this.base}/publishers/${id}`);}
  issues(status=''){return this.http.get<LibraryLoan[]>(`${this.base}/issues`,{params:new HttpParams().set('status',status)});}
  issue(body:unknown){return this.http.post<LibraryLoan>(`${this.base}/issues`,body);}
  returnBook(body:unknown){return this.http.post<LibraryLoan>(`${this.base}/returns`,body);}
  reservations(){return this.http.get<LibraryReservation[]>(`${this.base}/reservations`);}
  reserve(body:unknown){return this.http.post<LibraryReservation>(`${this.base}/reservations`,body);}
  cancelReservation(id:number){return this.http.delete<void>(`${this.base}/reservations/${id}`);}
  fines(status=''){return this.http.get<LibraryFine[]>(`${this.base}/fines`,{params:new HttpParams().set('status',status)});}
  payFine(id:number,amount:number){return this.http.post<LibraryFine>(`${this.base}/fines/${id}/payments`,{amount});}
  waiveFine(id:number){return this.http.post<LibraryFine>(`${this.base}/fines/${id}/waive`,{});}
  report(){return this.http.get<LibraryReport>(`${this.base}/reports/summary`);}
}
