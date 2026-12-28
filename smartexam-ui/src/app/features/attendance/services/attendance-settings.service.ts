
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import { AttendanceSettings } from '../models/attendance-settings.model';

@Injectable({
  providedIn: 'root'
})
export class AttendanceSettingsService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/attendance-settings`;

  /**
   * Load settings for the authenticated organization.
   */
  getSettings(): Observable<AttendanceSettings> {
    return this.http.get<AttendanceSettings>(
      this.apiUrl
    );
  }

  /**
   * Create or update settings for the authenticated organization.
   */
  saveSettings(
    request: AttendanceSettings
  ): Observable<AttendanceSettings> {
    return this.http.put<AttendanceSettings>(
      this.apiUrl,
      request
    );
  }
}
