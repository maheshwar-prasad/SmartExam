export type EnrollmentStatus =
  | 'ACTIVE'
  | 'PROMOTED'
  | 'TRANSFERRED'
  | 'PASSED'
  | 'FAILED'
  | 'DROPPED';


export interface StudentEnrollmentRecord {

  id: number;

  studentId: number;

  studentName?: string;

  admissionNo?: string;

  studentCode?: string;

  organizationId?: number;

  organizationName?: string;

  academicSessionId: number;

  academicSessionName?: string;

  classRoomId: number;

  classRoomName?: string;

  classRoomCode?: string;

  sectionId: number;

  sectionName?: string;

  sectionCode?: string;

  rollNo?: string;

  admissionDate?: string;

  enrollmentStatus: EnrollmentStatus;

  active: boolean;

  createdAt?: string;

  updatedAt?: string;
}


export interface StudentEnrollmentRequest {

  studentId: number;

  academicSessionId: number;

  classRoomId: number;

  sectionId: number;

  rollNo: string;

  admissionDate: string;

  enrollmentStatus: EnrollmentStatus;
}


export interface PageResponse<T> {

  content: T[];

  totalElements: number;

  totalPages: number;

  size: number;

  number: number;

  first: boolean;

  last: boolean;
}
