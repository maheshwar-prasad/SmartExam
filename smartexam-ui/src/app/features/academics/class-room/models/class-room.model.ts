export interface ClassRoom {

  id: number;

  organizationId: number;

  organizationName?: string | null;

  academicSessionId?: number | null;

  academicSessionName?: string | null;

  name: string;

  code: string;

  capacity?: number | null;

  description?: string | null;

  displayOrder?: number | null;

  active: boolean;

  createdAt?: string | null;

  updatedAt?: string | null;
}


export interface ClassRoomRequest {

  organizationId: number;

  academicSessionId?: number | null;

  name: string;

  code: string;

  capacity?: number | null;

  description?: string | null;

  displayOrder?: number | null;

  active?: boolean;
}


export interface ClassRoomUpdateRequest {

  organizationId: number;

  academicSessionId?: number | null;

  name?: string;

  code?: string;

  capacity?: number | null;

  description?: string | null;

  displayOrder?: number | null;

  active?: boolean;
}


export interface ClassRoomSearchRequest {

  keyword?: string;

  organizationId?: number;

  academicSessionId?: number;

  active?: boolean;

  page?: number;

  size?: number;

  sortBy?: string;

  direction?: 'ASC' | 'DESC';
}


export interface ClassRoomPageResponse {

  content: ClassRoom[];

  totalElements: number;

  totalPages: number;

  size: number;

  number: number;

  first: boolean;

  last: boolean;

  numberOfElements: number;

  empty: boolean;
}
