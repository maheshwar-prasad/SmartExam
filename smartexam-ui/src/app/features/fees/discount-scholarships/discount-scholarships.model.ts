export type ConcessionType = 'DISCOUNT' | 'SCHOLARSHIP';
export type ConcessionValueType = 'PERCENTAGE' | 'FIXED';
export type ConcessionStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED';

export interface DiscountScholarshipRequest {
  enrollmentId: number;
  feeStructureId: number | null;
  concessionType: ConcessionType;
  title: string;
  valueType: ConcessionValueType;
  value: number;
  reason: string;
  effectiveFrom: string;
  effectiveTo: string | null;
}

export interface DiscountScholarship {
  id: number;
  enrollmentId: number;
  studentId: number;
  studentName: string;
  rollNo: string;
  feeStructureId: number | null;
  feeStructureName: string;
  concessionType: ConcessionType;
  title: string;
  valueType: ConcessionValueType;
  value: number;
  reason: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  status: ConcessionStatus;
  decisionNotes: string | null;
  decidedAt: string | null;
  createdAt: string;
  active: boolean;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface EnrollmentOption {
  id: number;
  studentName: string;
  rollNo: string;
  classRoomName: string;
  sectionName: string;
}

export interface FeeStructureOption {
  id: number;
  name: string;
  amount: number;
  feeCategoryName: string;
}
