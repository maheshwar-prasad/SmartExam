export type FeeCategoryType =
  | 'TUITION' | 'ADMISSION' | 'REGISTRATION' | 'EXAMINATION'
  | 'TRANSPORT' | 'HOSTEL' | 'LIBRARY' | 'LABORATORY'
  | 'DEVELOPMENT' | 'SPORTS' | 'TECHNOLOGY' | 'CAUTION_DEPOSIT'
  | 'LATE_FEE' | 'MISCELLANEOUS';

export type FeeFrequency =
  | 'ONE_TIME' | 'MONTHLY' | 'QUARTERLY'
  | 'HALF_YEARLY' | 'YEARLY' | 'SEMESTER_WISE';

export interface FeeCategory {
  id: number;
  organizationId: number;
  name: string;
  code: string;
  categoryType: FeeCategoryType;
  frequency: FeeFrequency;
  mandatory: boolean;
  refundable: boolean;
  taxApplicable: boolean;
  description?: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface FeeCategoryRequest {
  name: string;
  code: string;
  categoryType: FeeCategoryType;
  frequency: FeeFrequency;
  mandatory: boolean;
  refundable: boolean;
  taxApplicable: boolean;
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

export const FEE_CATEGORY_TYPES: { value: FeeCategoryType; label: string }[] = [
  { value: 'TUITION', label: 'Tuition Fee' },
  { value: 'ADMISSION', label: 'Admission Fee' },
  { value: 'REGISTRATION', label: 'Registration Fee' },
  { value: 'EXAMINATION', label: 'Examination Fee' },
  { value: 'TRANSPORT', label: 'Transport Fee' },
  { value: 'HOSTEL', label: 'Hostel Fee' },
  { value: 'LIBRARY', label: 'Library Fee' },
  { value: 'LABORATORY', label: 'Laboratory Fee' },
  { value: 'DEVELOPMENT', label: 'Development Fee' },
  { value: 'SPORTS', label: 'Sports Fee' },
  { value: 'TECHNOLOGY', label: 'Technology Fee' },
  { value: 'CAUTION_DEPOSIT', label: 'Caution Deposit' },
  { value: 'LATE_FEE', label: 'Late Fee' },
  { value: 'MISCELLANEOUS', label: 'Miscellaneous' }
];

export const FEE_FREQUENCIES: { value: FeeFrequency; label: string }[] = [
  { value: 'ONE_TIME', label: 'One Time' },
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'QUARTERLY', label: 'Quarterly' },
  { value: 'HALF_YEARLY', label: 'Half Yearly' },
  { value: 'YEARLY', label: 'Yearly' },
  { value: 'SEMESTER_WISE', label: 'Semester Wise' }
];
