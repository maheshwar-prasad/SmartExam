
import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  TeacherAttendance,
  TeacherAttendanceRequest,
  TeacherAttendancePage,
  EmployeeMonthlyAttendance,
  Employee,
  EmployeePage
} from '../models/teacher-attendance.model';

@Injectable({
  providedIn: 'root'
})
export class TeacherAttendanceService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/employee-attendance`;

  // GET ATTENDANCE BY ID
  getById(id: number): Observable<TeacherAttendance> {
    return this.http.get<TeacherAttendance>(
      `${this.apiUrl}/${id}`
    );
  }

  // MARK ATTENDANCE
  markAttendance(
    request: TeacherAttendanceRequest
  ): Observable<TeacherAttendance> {
    return this.http.post<TeacherAttendance>(
      this.apiUrl,
      request
    );
  }

  // UPDATE ATTENDANCE
  updateAttendance(
    id: number,
    request: TeacherAttendanceRequest
  ): Observable<TeacherAttendance> {
    return this.http.put<TeacherAttendance>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  // DAILY ATTENDANCE
  getDailyAttendance(
    organizationId: number,
    attendanceDate: string,
    page = 0,
    size = 20,
    sortBy = 'employeeCode',
    sortDirection: 'ASC' | 'DESC' = 'ASC'
  ): Observable<TeacherAttendancePage> {

    const params = new HttpParams()
      .set('organizationId', organizationId)
      .set('attendanceDate', attendanceDate)
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('sortDirection', sortDirection);

    return this.http.get<TeacherAttendancePage>(
      `${this.apiUrl}/daily`,
      { params }
    );
  }

  // ATTENDANCE BETWEEN DATES
  getAttendanceBetweenDates(
    organizationId: number,
    startDate: string,
    endDate: string
  ): Observable<TeacherAttendance[]> {

    const params = new HttpParams()
      .set('organizationId', organizationId)
      .set('startDate', startDate)
      .set('endDate', endDate);

    return this.http.get<TeacherAttendance[]>(
      `${this.apiUrl}/date-range`,
      { params }
    );
  }

  // INDIVIDUAL EMPLOYEE ATTENDANCE
  getEmployeeAttendance(
    employeeId: number,
    startDate: string,
    endDate: string
  ): Observable<TeacherAttendance[]> {

    const params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);

    return this.http.get<TeacherAttendance[]>(
      `${this.apiUrl}/employee/${employeeId}/date-range`,
      { params }
    );
  }

  // DAILY STATUS COUNTS
//   getDailyCounts(
//     organizationId: number,
//     attendanceDate: string
//   ): Observable<EmployeeAttendanceDashboard> {
//
//     const params = new HttpParams()
//       .set('organizationId', organizationId)
//       .set('attendanceDate', attendanceDate);
//
//     return this.http.get<EmployeeAttendanceDashboard>(
//       `${this.apiUrl}/daily/count`,
//       { params }
//     );
//   }

  // MONTHLY SUMMARY
  getMonthlySummary(
    organizationId: number,
    startDate: string,
    endDate: string
  ): Observable<EmployeeMonthlyAttendance[]> {

    const params = new HttpParams()
      .set('organizationId', organizationId)
      .set('startDate', startDate)
      .set('endDate', endDate);

    return this.http.get<EmployeeMonthlyAttendance[]>(
      `${this.apiUrl}/monthly-summary`,
      { params }
    );
  }

  // CHECK IN
  checkIn(
    employeeId: number,
    organizationId: number,
    attendanceDate: string,
    checkInTime: string
  ): Observable<TeacherAttendance> {

    const params = new HttpParams()
      .set('employeeId', employeeId)
      .set('organizationId', organizationId)
      .set('attendanceDate', attendanceDate)
      .set('checkInTime', checkInTime);

    return this.http.post<TeacherAttendance>(
      `${this.apiUrl}/check-in`,
      null,
      { params }
    );
  }

  // CHECK OUT
  checkOut(
    employeeId: number,
    organizationId: number,
    attendanceDate: string,
    checkOutTime: string
  ): Observable<TeacherAttendance> {

    const params = new HttpParams()
      .set('employeeId', employeeId)
      .set('organizationId', organizationId)
      .set('attendanceDate', attendanceDate)
      .set('checkOutTime', checkOutTime);

    return this.http.post<TeacherAttendance>(
      `${this.apiUrl}/check-out`,
      null,
      { params }
    );
  }
  // GET ACTIVE EMPLOYEES FOR STAFF ATTENDANCE
  getEmployees(
    organizationId: number,
    page = 0,
    size = 100
  ): Observable<EmployeePage> {

    const params = new HttpParams()
      .set('organizationId', organizationId)
      .set('page', page)
      .set('size', size)
      .set('sortBy', 'firstName')
      .set('sortDirection', 'asc');

    return this.http.get<EmployeePage>(
      `${environment.apiUrl}/api/v1/employees`,
      { params }
    );
  }

}
