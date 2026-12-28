export type StudentDocumentType =
  | 'BIRTH_CERTIFICATE'
  | 'AADHAAR_CARD'
  | 'ID_PROOF'
  | 'ADDRESS_PROOF'
  | 'TRANSFER_CERTIFICATE'
  | 'PREVIOUS_SCHOOL_CERTIFICATE'
  | 'MARKSHEET'
  | 'CASTE_CERTIFICATE'
  | 'INCOME_CERTIFICATE'
  | 'MEDICAL_CERTIFICATE'
  | 'PHOTOGRAPH'
  | 'OTHER';

export interface StudentDocument {
  id: number;

  studentId: number;
  studentName?: string;
  studentCode?: string;

  documentType: StudentDocumentType;
  documentName: string;

  originalFileName: string;
  contentType?: string;
  fileSize?: number;

  documentNumber?: string;
  remarks?: string;

  active: boolean;

  createdAt?: string;
  updatedAt?: string;
}

export interface StudentDocumentUploadRequest {
  studentId: number;
  documentType: StudentDocumentType;
  documentName: string;
  documentNumber?: string;
  remarks?: string;
  file: File;
}
