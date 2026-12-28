export interface InvoiceReceiptLine {
  dueId: number;
  billingPeriod: string;
  feeStructureName: string;
  amount: number;
}

export interface InvoiceReceipt {
  paymentId: number;
  receiptNumber: string;
  studentName: string;
  rollNo: string;
  amount: number;
  paymentMethod: string;
  transactionReference: string | null;
  remarks: string | null;
  paidAt: string;
  items: InvoiceReceiptLine[];
}

export interface InvoiceReceiptPage {
  content: InvoiceReceipt[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
