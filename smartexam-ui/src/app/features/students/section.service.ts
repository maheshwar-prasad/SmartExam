import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../environments/environment';
import { Section } from './section.model';

@Injectable({
  providedIn: 'root'
})
export class SectionService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/sections`;


  getSections() {

    return this.http.get<Section[]>(
      this.apiUrl
    );

  }

}
