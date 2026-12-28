export type FeeFrequency =
  | 'ONE_TIME' | 'MONTHLY' | 'QUARTERLY'
  | 'HALF_YEARLY' | 'YEARLY' | 'SEMESTER_WISE';

export type LateFeeType = 'NONE' | 'FIXED' | 'PERCENTAGE';

export interface FeeStructure {
  id: number;
  organizationId: number;
  academicSessionId: number;
  academicSessionName: string;
  feeCategoryId: number;
  feeCategoryName: string;
  feeCategoryCode: string;
  classRoomId: number;
  classRoomName: string;
  sectionId: number | null;
  sectionName: string | null;
  name: string;
  frequency: FeeFrequency;
  amount: number;
  dueDay: number;
  lateFeeType: LateFeeType;
  lateFeeValue: number;
  graceDays: number;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  description?: string | null;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface FeeStructureRequest {
  academicSessionId: number;
  feeCategoryId: number;
  classRoomId: number;
  sectionId?: number | null;
  name: string;
  frequency: FeeFrequency;
  amount: number;
  dueDay: number;
  lateFeeType: LateFeeType;
  lateFeeValue: number;
  graceDays: number;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
  description?: string;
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
}

export interface LookupOption {
  id: number;
  name: string;
  active?: boolean;
  [key: string]: unknown;
}

export const FEE_FREQUENCIES: { value: FeeFrequency; label: string }[] = [
  { value: 'ONE_TIME', label: 'One Time' },
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'QUARTERLY', label: 'Quarterly' },
  { value: 'HALF_YEARLY', label: 'Half Yearly' },
  { value: 'YEARLY', label: 'Yearly' },
  { value: 'SEMESTER_WISE', label: 'Semester Wise' }
];

export const LATE_FEE_TYPES: { value: LateFeeType; label: string }[] = [
  { value: 'NONE', label: 'No Late Fee' },
  { value: 'FIXED', label: 'Fixed Amount' },
  { value: 'PERCENTAGE', label: 'Percentage' }
];
