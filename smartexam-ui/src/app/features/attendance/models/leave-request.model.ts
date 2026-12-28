
export type LeaveRequestStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export interface LeaveRequest {
  id: number;

  organizationId: number;
  organizationName?: string;

  teacherId: number;
  teacherName: string;
  teacherEmployeeCode?: string;

  leaveTypeId: number;
  leaveTypeName: string;
  leaveTypeCode?: string;

  academicSessionId: number;
  academicSessionName?: string;

  fromDate: string;
  toDate: string;
  numberOfDays: number;

  reason: string;
  status: LeaveRequestStatus;

  appliedAt?: string;

  approvedBy?: number;
  approvedAt?: string;

  rejectedBy?: number;
  rejectedAt?: string;

  approvalComments?: string;

  active?: boolean;
  createdAt?: string;
  createdBy?: number;
  updatedAt?: string;
  updatedBy?: number;
}

export interface LeaveRequestCreate {
  organizationId: number;
  teacherId: number;
  leaveTypeId: number;
  academicSessionId: number;
  fromDate: string;
  toDate: string;
  reason: string;
}

export interface LeaveRequestUpdate {
  organizationId?: number;
  teacherId?: number;
  leaveTypeId?: number;
  academicSessionId?: number;
  fromDate?: string;
  toDate?: string;
  reason?: string;
}

export interface LeaveRequestPage {
  content: LeaveRequest[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}
