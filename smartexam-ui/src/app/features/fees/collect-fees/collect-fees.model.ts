export interface OutstandingFeeDue {
  dueId: number;
  enrollmentId: number;
  studentName: string;
  rollNo: string;
  billingPeriod: string;
  feeStructureName: string;
  feeCategoryName: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
  balance: number;
  status: 'PENDING' | 'PARTIALLY_PAID' | string;
}

export type FeePaymentMethod = 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'CHEQUE' | 'CARD';

export interface CollectFeeRequest {
  dueIds: number[];
  amount: number;
  paymentMethod: FeePaymentMethod;
  transactionReference?: string;
  remarks?: string;
}

export interface FeePaymentAllocation {
  dueId: number;
  billingPeriod: string;
  feeStructureName: string;
  allocatedAmount: number;
}

export interface FeePaymentReceipt {
  paymentId: number;
  receiptNumber: string;
  amount: number;
  paymentMethod: string;
  transactionReference?: string;
  remarks?: string;
  paidAt: string;
  allocations: FeePaymentAllocation[];
}

export interface FeePaymentAllocationHistory {
  dueId: number;
  billingPeriod: string;
  feeStructureName: string;
  allocatedAmount: number;
}

export interface FeePaymentHistory {
  paymentId: number;
  receiptNumber: string;
  studentName: string;
  rollNo: string;
  amount: number;
  paymentMethod: string;
  transactionReference: string | null;
  paidAt: string;
  allocations: FeePaymentAllocationHistory[];
}

export interface FeePaymentHistoryPage {
  content: FeePaymentHistory[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}
