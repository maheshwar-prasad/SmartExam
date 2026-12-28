export type EnrollmentStatus =
  | 'ACTIVE'
  | 'PROMOTED'
  | 'TRANSFERRED'
  | 'PASSED'
  | 'FAILED'
  | 'DROPPED';


export interface EligibleStudentResponse {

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


/*
 * Alias used by StudentPromotion component.
 *
 * This allows existing code using EligibleStudent
 * to continue working.
 */
export type EligibleStudent = EligibleStudentResponse;


export interface StudentPromotionRequest {

  sourceAcademicSessionId: number;

  sourceClassRoomId: number;

  sourceSectionId?: number;

  targetAcademicSessionId: number;

  targetClassRoomId: number;

  targetSectionId?: number;

  studentIds: number[];
}


export interface StudentPromotionResponse {

  totalStudents: number;

  promotedStudents: number;

  failedStudents: number;

  results: PromotionResult[];
}


export interface PromotionResult {

  studentId: number;

  studentName?: string;

  oldEnrollmentId?: number;

  newEnrollmentId?: number;

  promoted: boolean;

  message: string;
}
