import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  InstitutionSettings,
  CreateInstitutionSettingsRequest,
  UpdateInstitutionSettingsRequest,
  LogoUploadResponse
} from '../models/institution-settings.model';

@Injectable({
  providedIn: 'root'
})
export class InstitutionSettingsService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/v1/institution-settings';

  private readonly organizationId = 1;

  getInstitutionSettings(): Observable<InstitutionSettings> {
    const params = new HttpParams()
      .set('organizationId', this.organizationId);

    return this.http.get<InstitutionSettings>(
      this.apiUrl,
      { params }
    );
  }

  createInstitutionSettings(
    request: CreateInstitutionSettingsRequest
  ): Observable<InstitutionSettings> {

    return this.http.post<InstitutionSettings>(
      this.apiUrl,
      request
    );
  }

  updateInstitutionSettings(
    request: UpdateInstitutionSettingsRequest
  ): Observable<InstitutionSettings> {

    const params = new HttpParams()
      .set('organizationId', this.organizationId);

    return this.http.put<InstitutionSettings>(
      this.apiUrl,
      request,
      { params }
    );
  }

  uploadLogo(file: File): Observable<LogoUploadResponse> {

    const formData = new FormData();

    formData.append('logoFile', file);

    const params = new HttpParams()
      .set('organizationId', this.organizationId);

    return this.http.post<LogoUploadResponse>(
      `${this.apiUrl}/logo`,
      formData,
      { params }
    );
  }
}
