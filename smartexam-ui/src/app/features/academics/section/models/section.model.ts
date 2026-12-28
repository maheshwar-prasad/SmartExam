export interface Section {
  id: number;

  organizationId: number;
  organizationName?: string | null;

  academicSessionId: number;
  academicSessionName?: string | null;

  classRoomId: number;
  classRoomName?: string | null;

  name: string;
  code: string;

  capacity?: number | null;

  description?: string | null;

  displayOrder?: number | null;

  active: boolean;

  createdAt?: string | null;
  updatedAt?: string | null;
}


/**
 * Create Section
 */
export interface SectionRequest {

  organizationId: number;

  academicSessionId: number;

  classRoomId: number;

  name: string;

  code: string;

  capacity?: number | null;

  description?: string | null;

  displayOrder?: number | null;

  active?: boolean;
}


/**
 * Update Section
 */
export interface SectionUpdateRequest {

  organizationId: number;

  academicSessionId: number;

  classRoomId: number;

  name: string;

  code: string;

  capacity?: number | null;

  description?: string | null;

  displayOrder?: number | null;

  active?: boolean;
}


/**
 * Search Section
 */
export interface SectionSearchRequest {

  keyword?: string;

  organizationId?: number;

  academicSessionId?: number;

  classRoomId?: number;

  active?: boolean;

  page?: number;

  size?: number;

  sortBy?: string;

  direction?: 'ASC' | 'DESC';
}


/**
 * Page Response
 */
export interface SectionPageResponse {

  content: Section[];

  totalElements: number;

  totalPages: number;

  size: number;

  number: number;

  first: boolean;

  last: boolean;

  numberOfElements: number;

  empty: boolean;
}
