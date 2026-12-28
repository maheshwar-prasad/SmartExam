
export type AttendanceStatus =
  | 'PRESENT'
  | 'ABSENT'
  | 'LATE'
  | 'HALF_DAY'
  | 'LEAVE';

export interface StudentAttendanceRequest {
  attendanceDate: string;
  studentEnrollmentId: number;
  teacherSubjectAssignmentId: number;
  status: AttendanceStatus;
  remarks?: string;
}

export interface StudentAttendanceSearchParams {
  attendanceDate?: string;
  classRoomId?: number;
  sectionId?: number;
  studentId?: number;
  status?: AttendanceStatus;
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: 'ASC' | 'DESC';
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}
export interface StudentAttendance {
  id: number;

  createdAt?: string;
  updatedAt?: string;

  attendanceDate: string;
  status: AttendanceStatus;
  remarks?: string;
  active?: boolean;

  studentEnrollmentId: number;
  studentId: number;
  studentCode?: string;
  admissionNo?: string;
  rollNo?: string;
  studentName?: string;

  teacherSubjectAssignmentId: number;
  teacherId?: number;
  teacherCode?: string;
  teacherName?: string;

  subjectId?: number;
  subjectCode?: string;
  subjectName?: string;

  academicSessionId?: number;
  academicSessionName?: string;

  classRoomId?: number;
  classRoomCode?: string;
  classRoomName?: string;

  sectionId?: number;
  sectionCode?: string;
  sectionName?: string;
}
