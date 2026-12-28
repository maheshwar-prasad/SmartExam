export interface Department {
  id: number;

  organizationId: number;
  organizationName?: string;

  campusId?: number;
  campusName?: string;

  name: string;
  code: string;
  description?: string;

  active: boolean;

  createdAt?: string;
  updatedAt?: string;
}

export interface DepartmentRequest {
  organizationId: number;
  campusId?: number;

  name: string;
  code: string;
  description?: string;
}
