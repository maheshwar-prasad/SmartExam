export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export interface Teacher {

  id: number;

  employeeCode: string;

  firstName: string;

  lastName: string;

  gender: Gender;

  dateOfBirth: string;

  joiningDate: string;

  qualification?: string;

  experienceYears?: number;

  specialization?: string;

  email?: string;

  mobile?: string;

  address?: string;

  photoUrl?: string;

  active: boolean;

  organizationId: number;

  organizationName?: string;

  userId: number;

  userName?: string;

  userEmail?: string;
}


export interface TeacherRequest {

  firstName: string;

  lastName: string;

  gender: Gender;

  dateOfBirth: string;

  joiningDate: string;

  qualification?: string;

  experienceYears?: number;

  specialization?: string;

  email?: string;

  mobile?: string;

  address?: string;

  organizationId: number;

  userId: number;
}


export interface TeacherUpdateRequest {

  firstName?: string;

  lastName?: string;

  gender?: Gender;

  dateOfBirth?: string;

  joiningDate?: string;

  qualification?: string;

  experienceYears?: number;

  specialization?: string;

  email?: string;

  mobile?: string;

  address?: string;

  active?: boolean;

  organizationId?: number;

  userId?: number;
}


export interface TeacherPhotoResponse {

  teacherId: number;

  photoUrl: string;
}


export interface TeacherSearchRequest {

  keyword?: string;

  organizationId?: number;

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
