export interface Subject {

  id: number;

  organizationId: number;

  organizationName?: string;

  academicSessionId?: number;

  academicSessionName?: string;

  name: string;

  code: string;

  description?: string;

  theoryMarks?: number;

  practicalMarks?: number;

  passMarks?: number;

  displayOrder?: number;

  active: boolean;

  createdAt?: string;

  updatedAt?: string;
}


export interface SubjectRequest {

  organizationId: number;

  academicSessionId?: number;

  name: string;

  code: string;

  description?: string;

  theoryMarks?: number;

  practicalMarks?: number;

  passMarks?: number;

  displayOrder?: number;
}


export interface SubjectUpdateRequest {

  organizationId?: number;

  academicSessionId?: number;

  name?: string;

  code?: string;

  description?: string;

  theoryMarks?: number;

  practicalMarks?: number;

  passMarks?: number;

  displayOrder?: number;

  active?: boolean;
}


export interface SubjectSearchRequest {

  keyword?: string;

  organizationId?: number;

  academicSessionId?: number;

  active?: boolean;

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

  numberOfElements: number;

  empty: boolean;
}


/* =========================================================
   CREATE REQUEST
   ========================================================= */

export interface SubjectRequest {

  organizationId: number;

  academicSessionId?: number;

  name: string;

  code: string;

  description?: string;

  theoryMarks?: number;

  practicalMarks?: number;

  passMarks?: number;

  displayOrder?: number;
}


/* =========================================================
   UPDATE REQUEST
   ========================================================= */

export interface SubjectUpdateRequest {

  organizationId?: number;

  academicSessionId?: number;

  name?: string;

  code?: string;

  description?: string;

  theoryMarks?: number;

  practicalMarks?: number;

  passMarks?: number;

  displayOrder?: number;

  active?: boolean;
}


/* =========================================================
   SEARCH REQUEST
   ========================================================= */

export interface SubjectSearchRequest {

  keyword?: string;

  organizationId?: number;

  academicSessionId?: number;

  active?: boolean;

  page?: number;

  size?: number;

  sortBy?: string;

  direction?: 'ASC' | 'DESC';
}


/* =========================================================
   PAGE RESPONSE
   ========================================================= */

export interface PageResponse<T> {

  content: T[];

  totalElements: number;

  totalPages: number;

  size: number;

  number: number;

  first: boolean;

  last: boolean;

  numberOfElements: number;

  empty: boolean;
}
