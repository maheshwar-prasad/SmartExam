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

import { environment } from '../../../../../environments/environment';

import {
  StaffDocument,
  StaffDocumentPageResponse,
  StaffDocumentRequest,
  StaffDocumentUpdateRequest
} from '../models/staff-document.model';


@Injectable({
  providedIn: 'root'
})
export class StaffDocumentService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/staff-documents`;


  // ============================================================
  // CREATE
  // ============================================================

  createDocument(
    request: StaffDocumentRequest
  ): Observable<StaffDocument> {

    return this.http.post<StaffDocument>(
      this.apiUrl,
      request
    );
  }


  // ============================================================
  // UPDATE
  // ============================================================

  updateDocument(
    id: number,
    request: StaffDocumentUpdateRequest
  ): Observable<StaffDocument> {

    return this.http.put<StaffDocument>(
      `${this.apiUrl}/${id}`,
      request
    );
  }


  // ============================================================
  // GET BY ID
  // ============================================================

  getDocumentById(
    id: number
  ): Observable<StaffDocument> {

    return this.http.get<StaffDocument>(
      `${this.apiUrl}/${id}`
    );
  }


  // ============================================================
  // GET ALL
  // ============================================================

  getDocuments(): Observable<StaffDocument[]> {

    return this.http.get<StaffDocument[]>(
      this.apiUrl
    );
  }


  // ============================================================
  // GET BY ORGANIZATION
  // ============================================================

  getDocumentsByOrganization(
    organizationId: number
  ): Observable<StaffDocument[]> {

    return this.http.get<StaffDocument[]>(
      `${this.apiUrl}/organization/${organizationId}`
    );
  }


  // ============================================================
  // GET BY TEACHER
  // ============================================================

  getDocumentsByTeacher(
    teacherId: number
  ): Observable<StaffDocument[]> {

    return this.http.get<StaffDocument[]>(
      `${this.apiUrl}/teacher/${teacherId}`
    );
  }


  // ============================================================
  // PAGINATION
  // ============================================================

  getDocumentsPage(
    page = 0,
    size = 10,
    sortBy = 'id',
    direction: 'ASC' | 'DESC' = 'DESC'
  ): Observable<StaffDocumentPageResponse> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('direction', direction);

    return this.http.get<StaffDocumentPageResponse>(
      `${this.apiUrl}/page`,
      { params }
    );
  }


  // ============================================================
  // ACTIVATE
  // ============================================================

  activateDocument(
    id: number
  ): Observable<StaffDocument> {

    return this.http.patch<StaffDocument>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }


  // ============================================================
  // DEACTIVATE
  // ============================================================

  deactivateDocument(
    id: number
  ): Observable<StaffDocument> {

    return this.http.patch<StaffDocument>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }


  // ============================================================
  // DELETE
  // ============================================================

  deleteDocument(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }


  // ============================================================
  // UPLOAD FILE
  // ============================================================

  uploadFile(
    documentId: number,
    file: File
  ): Observable<StaffDocument> {

    const formData = new FormData();

    formData.append(
      'file',
      file,
      file.name
    );

    return this.http.post<StaffDocument>(
      `${this.apiUrl}/${documentId}/file`,
      formData
    );
  }


  // ============================================================
  // DOWNLOAD FILE
  // ============================================================

  downloadFile(
    documentId: number
  ): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/${documentId}/file`,
      {
        responseType: 'blob'
      }
    );
  }


  // ============================================================
  // DELETE FILE
  // ============================================================

  deleteFile(
    documentId: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${documentId}/file`
    );
  }


  // ============================================================
  // VERIFY
  // ============================================================

  verifyDocument(
    id: number,
    verifiedBy: number,
    comments: string
  ): Observable<StaffDocument> {

    const params = new HttpParams()
      .set('verifiedBy', verifiedBy)
      .set('comments', comments);

    return this.http.patch<StaffDocument>(
      `${this.apiUrl}/${id}/verify`,
      {},
      { params }
    );
  }


  // ============================================================
  // REJECT
  // ============================================================

  rejectDocument(
    id: number,
    rejectedBy: number,
    comments: string
  ): Observable<StaffDocument> {

    const params = new HttpParams()
      .set('rejectedBy', rejectedBy)
      .set('comments', comments);

    return this.http.patch<StaffDocument>(
      `${this.apiUrl}/${id}/reject`,
      {},
      { params }
    );
  }
}
