export interface LookupOption {
  id: number;
  name: string;
  [key: string]: any;
}

export interface EligibleStudent {
  enrollmentId: number;
  studentId: number;
  firstName: string;
  lastName: string;
  rollNo: string;
  classRoomId: number;
  sectionId: number;
  academicSessionId: number;
}

export interface FeeStructureOption {
  id: number;
  name: string;
  amount: number;
  academicSessionId: number;
  classRoomId: number;
  sectionId?: number | null;
  active: boolean;
}

export interface StudentFeeAssignment {
  id: number;
  enrollmentId: number;
  studentId: number;
  studentName: string;
  rollNo: string;
  feeStructureId: number;
  feeStructureName: string;
  feeCategoryName: string;
  academicSessionId: number;
  academicSessionName: string;
  assignedAmount: number;
  assignedOn: string;
  active: boolean;
}

export interface BulkAssignmentRequest {
  feeStructureId: number;
  enrollmentIds: number[];
}
