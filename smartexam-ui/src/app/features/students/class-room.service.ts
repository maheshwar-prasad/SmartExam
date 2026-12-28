import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../environments/environment';
import { ClassRoom } from './class-room.model';

@Injectable({
  providedIn: 'root'
})
export class ClassRoomService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/classrooms`;


  getClassRooms() {

    return this.http.get<ClassRoom[]>(
      this.apiUrl
    );

  }

}
