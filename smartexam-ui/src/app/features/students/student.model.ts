export interface Student {

  id: number;

  studentCode: string;

  admissionNo: string;

  rollNo?: string;

  admissionDate?: string;

  firstName: string;

  lastName: string;

  dateOfBirth?: string;

  gender?: string;

  bloodGroup?: string;

  fatherName?: string;

  motherName?: string;

  guardianName?: string;

  mobile?: string;

  email?: string;

  address?: string;

  photoUrl?: string;

  organizationId?: number;

  organizationName?: string;

  classId?: number;

  className?: string;

  sectionId?: number;

  sectionName?: string;

  active: boolean;

  createdAt?: string;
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
