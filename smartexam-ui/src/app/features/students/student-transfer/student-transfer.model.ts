export type EnrollmentStatus =
  | 'ACTIVE'
  | 'PROMOTED'
  | 'TRANSFERRED'
  | 'PASSED'
  | 'FAILED'
  | 'DROPPED';


export interface EligibleTransferStudent {
  studentId: number;
  enrollmentId: number;

  studentCode?: string;
  admissionNo?: string;
  studentName?: string;
  rollNo?: string;

  academicSessionId: number;
  academicSessionName?: string;

  classRoomId: number;
  classRoomName?: string;

  sectionId: number;
  sectionName?: string;

  admissionDate?: string;

  enrollmentStatus: EnrollmentStatus;
  active: boolean;
}


export interface StudentTransferRequest {
  studentId: number;

  sourceAcademicSessionId: number;
  sourceClassRoomId: number;
  sourceSectionId?: number;

  targetAcademicSessionId: number;
  targetClassRoomId: number;
  targetSectionId?: number;

  transferDate: string;

  reason?: string;
  remarks?: string;
}


export interface StudentTransferResponse {
  studentId: number;

  studentCode?: string;
  admissionNo?: string;
  studentName?: string;

  oldEnrollmentId?: number;
  newEnrollmentId?: number;

  sourceAcademicSessionId?: number;
  sourceAcademicSessionName?: string;

  sourceClassRoomId?: number;
  sourceClassRoomName?: string;

  sourceSectionId?: number;
  sourceSectionName?: string;

  targetAcademicSessionId?: number;
  targetAcademicSessionName?: string;

  targetClassRoomId?: number;
  targetClassRoomName?: string;

  targetSectionId?: number;
  targetSectionName?: string;

  transferDate?: string;

  reason?: string;
  remarks?: string;

  status?: string;
}
