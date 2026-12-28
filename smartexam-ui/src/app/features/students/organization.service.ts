import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../environments/environment';
import {
  Organization,
  OrganizationPageResponse
} from './organization.model';

@Injectable({
  providedIn: 'root'
})
export class OrganizationService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/organizations`;


  getOrganizations() {

    return this.http.get<OrganizationPageResponse>(
      `${this.apiUrl}?page=0&size=100&sortBy=name&direction=asc`
    );

  }

}
