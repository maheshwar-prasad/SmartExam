export interface PaymentMethodReportRow { method: string; amount: number; transactions: number; }
export interface MonthlyFinanceReportRow { month: string; grossCollected: number; processedRefunds: number; netCollections: number; }
export interface FeeFinanceReport {
  fromDate: string; toDate: string;
  grossCollected: number; processedRefunds: number; netCollections: number;
  paymentCount: number; processedRefundCount: number;
  totalBilled: number; paidAgainstDues: number; outstandingAmount: number;
  paymentMethods: PaymentMethodReportRow[];
  monthlyTrend: MonthlyFinanceReportRow[];
}
