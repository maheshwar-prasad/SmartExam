export interface ClassSubject {

  id: number;

  organizationId: number;
  organizationName?: string | null;

  academicSessionId: number;
  academicSessionName?: string | null;

  classRoomId: number;
  classRoomName?: string | null;

  subjectId: number;
  subjectName?: string | null;
  subjectCode?: string | null;

  active: boolean;

  createdAt?: string | null;
  updatedAt?: string | null;
}


// =========================================================
// CREATE REQUEST
// =========================================================

export interface ClassSubjectRequest {

  organizationId: number;

  academicSessionId: number;

  classRoomId: number;

  subjectId: number;

  active?: boolean;
}


// =========================================================
// UPDATE REQUEST
// =========================================================

export interface ClassSubjectUpdateRequest {

  organizationId: number;

  academicSessionId: number;

  classRoomId: number;

  subjectId: number;

  active?: boolean;
}


// =========================================================
// SEARCH REQUEST
// =========================================================

export interface ClassSubjectSearchRequest {

  keyword?: string;

  organizationId?: number;

  academicSessionId?: number;

  classRoomId?: number;

  subjectId?: number;

  active?: boolean;

  page?: number;

  size?: number;

  sortBy?: string;

  direction?: 'ASC' | 'DESC';
}


// =========================================================
// PAGE RESPONSE
// =========================================================

export interface ClassSubjectPageResponse {

  content: ClassSubject[];

  totalElements: number;

  totalPages: number;

  size: number;

  number: number;

  first: boolean;

  last: boolean;

  numberOfElements: number;

  empty: boolean;
}
