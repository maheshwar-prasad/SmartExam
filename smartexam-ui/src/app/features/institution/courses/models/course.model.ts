export type CourseType =
  | 'CORE'
  | 'ELECTIVE'
  | 'PRACTICAL'
  | 'LAB'
  | 'PROJECT'
  | 'OTHER';

export interface Course {
  id: number;

  organizationId: number;
  campusId: number;
  departmentId: number;
  programId: number;

  name: string;
  code: string;
  description?: string | null;

  credits: number;
  semester: number;
  courseType: CourseType | string;
  active: boolean;

  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCourseRequest {
  organizationId: number;
  campusId: number;
  departmentId: number;
  programId: number;

  name: string;
  code: string;
  description?: string | null;

  credits: number;
  semester: number;
  courseType: string;
  active: boolean;
}

export interface UpdateCourseRequest {
  organizationId: number;
  campusId: number;
  departmentId: number;
  programId: number;

  name: string;
  code: string;
  description?: string | null;

  credits: number;
  semester: number;
  courseType: string;
  active: boolean;
}

export interface CourseSearchParams {
  organizationId: number;

  page?: number;
  size?: number;

  sortBy?: string;
  direction?: 'asc' | 'desc';

  search?: string;
  courseType?: string;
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
