export type RefundStatus = 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'PROCESSED';

export interface FeeRefund {
  id: number;
  refundNumber: string;
  paymentId: number;
  receiptNumber: string;
  studentName: string;
  rollNo: string;
  paymentAmount: number;
  previouslyRefunded: number;
  refundableBalance: number;
  refundAmount: number;
  reason: string;
  status: RefundStatus;
  decisionNotes: string | null;
  requestedAt: string;
  processedAt: string | null;
}

export interface FeeRefundRequest {
  paymentId: number;
  amount: number;
  reason: string;
}

export interface RefundPage {
  content: FeeRefund[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface RefundPaymentOption {
  paymentId: number;
  receiptNumber: string;
  studentName: string;
  rollNo: string;
  amount: number;
  paidAt: string;
}
