export interface AcademicYear {
  id: number;

  organizationId: number;

  name: string;
  code: string;

  startDate: string;
  endDate: string;

  active: boolean;
  currentYear: boolean;

  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAcademicYearRequest {
  organizationId: number;

  name: string;
  code: string;

  startDate: string;
  endDate: string;

  active: boolean;
  currentYear: boolean;
}

export interface UpdateAcademicYearRequest {
  organizationId: number;

  name: string;
  code: string;

  startDate: string;
  endDate: string;

  active: boolean;
  currentYear: boolean;
}

export interface AcademicYearSearchParams {
  organizationId: number;

  page?: number;
  size?: number;

  sortBy?: string;
  direction?: 'asc' | 'desc';

  search?: string;
  status?: string;
}

export interface PageResponse<T> {
  content: T[];

  empty: boolean;
  first: boolean;
  last: boolean;

  number: number;
  numberOfElements: number;
  size: number;

  totalElements: number;
  totalPages: number;
}
