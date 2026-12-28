export interface Curriculum {
  id: number;

  organizationId: number;
  organizationName?: string;

  academicSessionId: number;
  academicSessionName?: string;

  classRoomId: number;
  classRoomName?: string;
  classRoomCode?: string;

  name: string;
  code: string;
  description?: string;

  active: boolean;

  createdAt?: string;
  createdBy?: number;

  updatedAt?: string;
  updatedBy?: number;
}


// =========================================================
// CREATE REQUEST
// =========================================================

export interface CurriculumRequest {
  organizationId: number;
  academicSessionId: number;
  classRoomId: number;

  name: string;
  code: string;
  description?: string;

  active?: boolean;
}


// =========================================================
// UPDATE REQUEST
// =========================================================

export interface CurriculumUpdateRequest {
  organizationId: number;
  academicSessionId: number;
  classRoomId: number;

  name: string;
  code: string;
  description?: string;

  active?: boolean;
}


// =========================================================
// CURRICULUM SUBJECT
// =========================================================

export interface CurriculumSubject {
  id: number;

  curriculumId: number;

  classSubjectId: number;

  subjectId?: number;
  subjectName?: string;
  subjectCode?: string;

  sequenceNo: number;

  theoryMarks?: number;
  practicalMarks?: number;
  passingMarks?: number;

  active: boolean;

  createdAt?: string;
  createdBy?: number;

  updatedAt?: string;
  updatedBy?: number;
}


// =========================================================
// ADD / UPDATE CURRICULUM SUBJECT
// =========================================================

export interface CurriculumSubjectRequest {
  classSubjectId: number;

  sequenceNo: number;

  theoryMarks?: number;
  practicalMarks?: number;
  passingMarks?: number;

  active?: boolean;
}


// =========================================================
// SUBJECT PAGE RESPONSE
// =========================================================

export interface CurriculumSubjectPageResponse {
  content: CurriculumSubject[];

  page: number;
  size: number;

  totalElements: number;
  totalPages: number;

  first: boolean;
  last: boolean;
}
