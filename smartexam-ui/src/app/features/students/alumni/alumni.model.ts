export type AlumniStatus =
  | 'ACTIVE'
  | 'INACTIVE';


export interface Alumni {

  id: number;

  studentId: number;

  studentCode?: string;

  admissionNo?: string;

  studentName?: string;

  mobile?: string;

  email?: string;

  organizationId?: number;

  leavingDate?: string;

  graduationYear?: number;

  lastClassName?: string;

  lastAcademicSession?: string;

  higherEducation?: string;

  currentOrganization?: string;

  currentDesignation?: string;

  currentCity?: string;

  currentCountry?: string;

  remarks?: string;

  status: AlumniStatus;

  active: boolean;

  createdAt?: string;

  updatedAt?: string;
}


export interface AlumniRequest {

  studentId: number;

  leavingDate?: string;

  graduationYear?: number;

  lastClassName?: string;

  lastAcademicSession?: string;

  higherEducation?: string;

  currentOrganization?: string;

  currentDesignation?: string;

  currentCity?: string;

  currentCountry?: string;

  remarks?: string;
}


export interface PageResponse<T> {

  content: T[];

  page: number;

  size: number;

  totalElements: number;

  totalPages: number;

  first: boolean;

  last: boolean;

}
