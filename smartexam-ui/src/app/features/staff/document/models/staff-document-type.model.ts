export interface StaffDocumentType {

  id: number;

  organizationId: number;

  organizationName?: string | null;

  name: string;

  code: string;

  description?: string | null;

  active: boolean;

  createdAt?: string | null;
  createdBy?: number | null;

  updatedAt?: string | null;
  updatedBy?: number | null;
}


export interface StaffDocumentTypeRequest {

  organizationId: number;

  name: string;

  code: string;

  description?: string | null;

  active: boolean;
}


export interface StaffDocumentTypeUpdateRequest {

  organizationId?: number;

  name: string;

  code: string;

  description?: string | null;

  active: boolean;
}
