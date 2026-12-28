export interface LookupOption {
  id: number;
  name: string;
}

export interface GenerateFeeDuesRequest {
  academicSessionId: number;
  billingMonth: string;
}

export interface FeeDueRow {
  assignmentId: number;
  enrollmentId: number;
  studentId: number;
  studentName: string;
  rollNo: string;
  feeStructureId: number;
  feeStructureName: string;
  feeCategoryName: string;
  billingPeriod: string;
  dueDate: string;

  originalAmount: number;
  status: string;
  concessionAmount: number;
  amount: number; // Final payable amount after concession
}

export interface FeeDuesPreview {
  academicSessionId: number;
  billingMonth: string;
  eligibleAssignments: number;
  alreadyGenerated: number;
  totalAmount: number;
  rows: FeeDueRow[];
}

export interface GenerateFeeDuesResult {
  billingMonth: string;
  generatedCount: number;
  skippedCount: number;
  generatedAmount: number;
  message: string;
}
