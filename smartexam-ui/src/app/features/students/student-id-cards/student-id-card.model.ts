export interface StudentIdCard {

  id: number;

  studentId: number;

  studentName?: string;

  studentCode?: string;

  admissionNo?: string;

  academicSessionId?: number;

  academicSessionName?: string;

  cardNumber?: string;

  templateName?: string;

  fileName?: string;

  status?: string;

  remarks?: string;

  active: boolean;

  createdAt?: string;

  updatedAt?: string;
}


export interface StudentIdCardGenerateRequest {

  academicSessionId: number;

  templateName?: string;

  remarks?: string;
}


export interface StudentIdCardBulkRequest {

  studentIds: number[];

  academicSessionId: number;

  templateName?: string;

  remarks?: string;
}


export interface BulkStudentIdCardResult {

  studentId: number;

  studentName?: string;

  status: 'SUCCESS' | 'FAILED';

  message?: string;

  cardId?: number;

  cardNumber?: string;
}


export interface StudentIdCardBulkResponse {

  total: number;

  success: number;

  failed: number;

  results: BulkStudentIdCardResult[];
}
