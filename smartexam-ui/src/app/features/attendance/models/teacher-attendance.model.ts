
export type EmployeeAttendanceStatus =
  | 'PRESENT'
  | 'ABSENT'
  | 'HALF_DAY'
  | 'ON_LEAVE'
  | 'HOLIDAY'
  | 'WEEKLY_OFF';

export interface TeacherAttendance {
  id: number;

  employeeId: number;
  organizationId: number;

  employeeCode: string;
  employeeName: string;
  employeeType: string;

  attendanceDate: string;
  status: EmployeeAttendanceStatus;

  checkInTime?: string;
  checkOutTime?: string;

  remarks?: string;

  createdAt?: string;
  updatedAt?: string;
}

export interface TeacherAttendanceRequest {
  employeeId: number;
  organizationId: number;
  attendanceDate: string;
  status: EmployeeAttendanceStatus;
  checkInTime?: string;
  checkOutTime?: string;
  remarks?: string;
}

export interface TeacherAttendancePage {
  content: TeacherAttendance[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface TeacherAttendanceDashboard {
  [status: string]: number;
}

export interface EmployeeMonthlyAttendance {
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  totalDays?: number;
  presentDays?: number;
  absentDays?: number;
  halfDays?: number;
  leaveDays?: number;
  [key: string]: unknown;
}

export interface Employee {
  id: number;
  organizationId: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  employeeType: string;
  active: boolean;
}

export interface EmployeePage {
  content: Employee[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}


