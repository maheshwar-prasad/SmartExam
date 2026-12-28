import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

import {
  PageResponse,
  Student
} from './student.model';


export interface StudentCreateRequest {

  firstName: string;

  lastName: string;

  dateOfBirth: string;

  gender: string;

  bloodGroup?: string;

  fatherName: string;

  motherName?: string;

  guardianName?: string;

  mobile: string;

  email?: string;

  address?: string;

  photoUrl?: string;

  organizationId: number;

  classId: number;

  sectionId: number;

}


export interface StudentUpdateRequest {

  firstName: string;

  lastName: string;

  dateOfBirth: string;

  gender: string;

  bloodGroup?: string;

  fatherName: string;

  motherName?: string;

  guardianName?: string;

  mobile: string;

  email?: string;

  address?: string;

  photoUrl?: string;

  organizationId: number;

  classId: number;

  sectionId: number;

}


@Injectable({
  providedIn: 'root'
})
export class StudentService {

  private readonly http =
    inject(HttpClient);


  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/students`;


  // ========================================================
  // GET STUDENTS
  // ========================================================

  getStudents(
    page: number,
    size: number
  ) {

    return this.http.get<PageResponse<Student>>(
      `${this.apiUrl}/page?page=${page}&size=${size}`
    );

  }


  // ========================================================
  // GET STUDENT BY ID
  // ========================================================

  getStudentById(
    id: number
  ) {

    return this.http.get<Student>(
      `${this.apiUrl}/${id}`
    );

  }


  // ========================================================
  // CREATE STUDENT
  // ========================================================

  createStudent(
    student: StudentCreateRequest
  ) {

    return this.http.post<Student>(
      this.apiUrl,
      student
    );

  }


  // ========================================================
  // UPDATE STUDENT
  // ========================================================

  updateStudent(
    id: number,
    student: StudentUpdateRequest
  ) {

    return this.http.put<Student>(
      `${this.apiUrl}/${id}`,
      student
    );

  }

  deleteStudent(id: number) {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  activateStudent(id: number): Observable<Student> {

    return this.http.patch<Student>(
      `${this.apiUrl}/${id}/activate`,
      {}
    );

  }

}
