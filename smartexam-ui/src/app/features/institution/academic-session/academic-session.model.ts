export interface AcademicSession {
  id: number;
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  description?: string | null;
  active: boolean;
  currentSession: boolean;
  organizationId: number;
}

export interface AcademicSessionCreateRequest {
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  description?: string;
  active: boolean;
  currentSession: boolean;
  organizationId: number;
}

export interface AcademicSessionUpdateRequest {
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  description?: string;
  active: boolean;
  currentSession: boolean;
  organizationId: number;
}

export interface AcademicSessionPageResponse {
  content: AcademicSession[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first?: boolean;
  last?: boolean;
  numberOfElements?: number;
  empty?: boolean;
}
