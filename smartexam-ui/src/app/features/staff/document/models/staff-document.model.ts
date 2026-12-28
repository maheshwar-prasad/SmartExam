export type DocumentVerificationStatus =
  | 'PENDING'
  | 'VERIFIED'
  | 'REJECTED';


export interface StaffDocument {

  id: number;

  organizationId: number;
  organizationName?: string | null;

  teacherId: number;
  teacherName?: string | null;
  teacherEmployeeCode?: string | null;

  documentTypeId: number;
  documentTypeName?: string | null;
  documentTypeCode?: string | null;

  documentNumber?: string | null;
  documentName?: string | null;

  issueDate?: string | null;
  expiryDate?: string | null;

  description?: string | null;

  fileName?: string | null;
  fileType?: string | null;
  fileSize?: number | null;

  verificationStatus: DocumentVerificationStatus;

  verifiedBy?: number | null;
  verifiedAt?: string | null;
  verificationComments?: string | null;

  active: boolean;

  createdAt?: string | null;
  createdBy?: number | null;

  updatedAt?: string | null;
  updatedBy?: number | null;
}


// ============================================================
// CREATE
// ============================================================

export interface StaffDocumentRequest {

  organizationId: number;

  teacherId: number;

  documentTypeId: number;

  documentNumber?: string | null;

  documentName?: string | null;

  issueDate?: string | null;

  expiryDate?: string | null;

  description?: string | null;

  active: boolean;
}


// ============================================================
// UPDATE
// ============================================================

export interface StaffDocumentUpdateRequest {

  organizationId: number;

  teacherId: number;

  documentTypeId: number;

  documentNumber?: string | null;

  documentName?: string | null;

  issueDate?: string | null;

  expiryDate?: string | null;

  description?: string | null;

  active: boolean;
}


// ============================================================
// PAGE
// ============================================================

export interface StaffDocumentPageResponse {

  content: StaffDocument[];

  totalElements: number;

  totalPages: number;

  size: number;

  number: number;

  first: boolean;

  last: boolean;
}
