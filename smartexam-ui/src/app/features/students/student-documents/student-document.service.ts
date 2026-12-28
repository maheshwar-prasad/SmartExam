import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  StudentDocument,
  StudentDocumentUploadRequest
} from './student-document.model';

@Injectable({
  providedIn: 'root'
})
export class StudentDocumentService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/student-documents`;
    uploadDocument(
      studentId: number,
      documentType: string,
      description: string,
      file: File
    ): Observable<any> {

      const formData = new FormData();

      formData.append('studentId', String(studentId));
      formData.append('documentType', documentType);
      formData.append('description', description);
      formData.append('file', file);

      return this.http.post(
        `${this.apiUrl}/student/${studentId}`,
        formData
      );
    }
  getByStudentId(studentId: number): Observable<StudentDocument[]> {
    return this.http.get<StudentDocument[]>(
      `${this.apiUrl}/student/${studentId}`
    );
  }

  getById(id: number): Observable<StudentDocument> {
    return this.http.get<StudentDocument>(
      `${this.apiUrl}/${id}`
    );
  }

  upload(
    studentId: number,
    documentType: string,
    documentName: string,
    documentNumber: string,
    remarks: string,
    file: File
  ): Observable<StudentDocument> {

    const formData = new FormData();

    formData.append('documentType', documentType);
    formData.append('documentName', documentName);

    if (documentNumber?.trim()) {
      formData.append(
        'documentNumber',
        documentNumber.trim()
      );
    }

    if (remarks?.trim()) {
      formData.append(
        'remarks',
        remarks.trim()
      );
    }

    formData.append(
      'file',
      file,
      file.name
    );

    return this.http.post<StudentDocument>(
      `${this.apiUrl}/student/${studentId}`,
      formData
    );
  }

  download(id: number): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/${id}/download`,
      {
        responseType: 'blob'
      }
    );
  }

  activate(id: number): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );
  }

  deactivate(id: number): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/${id}/deactivate`,
      {}
    );
  }
}
