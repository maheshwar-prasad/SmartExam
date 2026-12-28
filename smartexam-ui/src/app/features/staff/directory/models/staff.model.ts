export type StaffStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'ON_LEAVE'
  | 'RESIGNED'
  | 'TERMINATED';

export type StaffType =
  | 'TEACHING'
  | 'NON_TEACHING'
  | 'ADMINISTRATIVE'
  | 'SUPPORT';

export type EmploymentType =
  | 'FULL_TIME'
  | 'PART_TIME'
  | 'CONTRACT'
  | 'TEMPORARY'
  | 'INTERN';

export interface StaffCreateRequest {

  staffCode: string;

  employeeCode?: string;

  firstName: string;

  middleName?: string;

  lastName: string;

  gender?: string;

  dateOfBirth?: string;

  email?: string;

  phone?: string;

  alternatePhone?: string;

  designation?: string;

  departmentId?: number;

  staffType: StaffType;

  employmentType: EmploymentType;

  joiningDate?: string;

  qualification?: string;

  experienceYears?: number;

  address?: string;

  city?: string;

  state?: string;

  country?: string;

  postalCode?: string;

  emergencyContactName?: string;

  emergencyContactPhone?: string;

  emergencyContactRelation?: string;
}

export interface StaffUpdateRequest
  extends StaffCreateRequest {

  status: StaffStatus;
}

export interface StaffResponse {

  id: number;

  organizationId: number;

  staffCode: string;

  employeeCode?: string;

  firstName: string;

  middleName?: string;

  lastName: string;

  fullName?: string;

  gender?: string;

  dateOfBirth?: string;

  email?: string;

  phone?: string;

  alternatePhone?: string;

  profilePhotoUrl?: string;

  designation?: string;

  departmentId?: number;

  staffType: StaffType;

  employmentType: EmploymentType;

  joiningDate?: string;

  qualification?: string;

  experienceYears?: number;

  address?: string;

  city?: string;

  state?: string;

  country?: string;

  postalCode?: string;

  emergencyContactName?: string;

  emergencyContactPhone?: string;

  emergencyContactRelation?: string;

  status: StaffStatus;

  active: boolean;

  createdAt?: string;

  updatedAt?: string;
}

export interface StaffPageResponse {

  content: StaffResponse[];

  number: number;

  size: number;

  totalPages: number;

  totalElements: number;

  numberOfElements: number;

  first: boolean;

  last: boolean;

  empty: boolean;
}
