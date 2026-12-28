export type WithdrawalStatus =
  | 'ACTIVE'
  | 'INACTIVE';

export interface StudentWithdrawal {

  id: number;

  studentId: number;

  studentCode?: string;

  admissionNo?: string;

  studentName?: string;

  mobile?: string;

  email?: string;

  organizationId?: number;

  withdrawalDate: string;

  reason: string;

  remarks?: string;

  lastClassName?: string;

  lastAcademicSession?: string;

  status: WithdrawalStatus;

  active: boolean;

  createdAt?: string;

  updatedAt?: string;
}


export interface StudentWithdrawalRequest {

  studentId: number;

  withdrawalDate: string;

  reason: string;

  remarks?: string;

  lastClassName?: string;

  lastAcademicSession?: string;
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
