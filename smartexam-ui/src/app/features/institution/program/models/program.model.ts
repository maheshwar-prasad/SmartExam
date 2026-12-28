export type ProgramType =
  | 'UNDERGRADUATE'
  | 'POSTGRADUATE'
  | 'DIPLOMA'
  | 'CERTIFICATE'
  | 'PHD'
  | 'OTHER';

export type DurationUnit =
  | 'MONTHS'
  | 'YEARS'
  | 'SEMESTERS';

export interface Program {
  id: number;
  organizationId: number;
  departmentId: number;

  name: string;
  code: string;

  programType: ProgramType;

  duration: number;
  durationUnit: DurationUnit;

  description?: string;
  active: boolean;

  createdAt?: string;
  updatedAt?: string;
}

export interface CreateProgramRequest {
  organizationId: number;
  departmentId: number;
  name: string;
  code: string;
  programType: ProgramType;
  duration: number;
  durationUnit: DurationUnit;
  description?: string;
  active?: boolean;
}

export interface UpdateProgramRequest {
  organizationId: number;
  departmentId: number;
  name: string;
  code: string;
  programType: ProgramType;
  duration: number;
  durationUnit: DurationUnit;
  description?: string;
  active: boolean;
}

export interface PageResponse<T> {
  content: T[];

  totalElements: number;
  totalPages: number;

  size: number;
  number: number;

  first: boolean;
  last: boolean;
  empty: boolean;

  pageable?: {
    offset?: number;
    pageNumber?: number;
    pageSize?: number;
  };

  sort?: {
    sorted?: boolean;
    unsorted?: boolean;
    empty?: boolean;
  };
}

  export interface ProgramSearchParams {
    organizationId: number;

    page?: number;

    size?: number;

    search?: string;

    type?: ProgramType | '';

    status?: 'ACTIVE' | 'INACTIVE' | '';

    sortBy?: string;

    direction?: 'asc' | 'desc';
  }
