export type EnrollmentStatus =
  | 'ACTIVE'
  | 'PROMOTED'
  | 'TRANSFERRED'
  | 'PASSED'
  | 'FAILED'
  | 'DROPPED';

export interface StudentInfo {
  id: number;
  studentCode?: string;
  admissionNo?: string;
  rollNo?: string;
  admissionDate?: string;

  firstName: string;
  lastName?: string;

  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;

  fatherName?: string;
  motherName?: string;
  guardianName?: string;

  mobile?: string;
  email?: string;
  address?: string;
  photoUrl?: string;

  organizationId?: number;
  organizationName?: string;

  active: boolean;
}

export interface CurrentEnrollment {
  enrollmentId: number;

  academicSessionId?: number;
  academicSessionName?: string;

  classRoomId?: number;
  classRoomName?: string;

  sectionId?: number;
  sectionName?: string;

  rollNo?: string;
  admissionDate?: string;

  enrollmentStatus: EnrollmentStatus;
  active: boolean;
}

export interface EnrollmentHistory {
  enrollmentId: number;

  academicSessionId?: number;
  academicSessionName?: string;

  classRoomId?: number;
  classRoomName?: string;

  sectionId?: number;
  sectionName?: string;

  rollNo?: string;
  admissionDate?: string;

  enrollmentStatus: EnrollmentStatus;
  active: boolean;
}

export interface TransferHistory {
  transferId: number;

  sourceAcademicSessionId: number;
  sourceAcademicSessionName?: string;

  sourceClassRoomId: number;
  sourceClassRoomName?: string;

  sourceSectionId: number;
  sourceSectionName?: string;

  targetAcademicSessionId: number;
  targetAcademicSessionName?: string;

  targetClassRoomId: number;
  targetClassRoomName?: string;

  targetSectionId: number;
  targetSectionName?: string;

  transferDate: string;

  reason?: string;
  remarks?: string;
}

export interface StudentProfileResponse {
  student: StudentInfo;

  currentEnrollment?: CurrentEnrollment | null;

  enrollmentHistory: EnrollmentHistory[];

  transferHistory: TransferHistory[];
}
