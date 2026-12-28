export interface LeaveType {
  id: number;
  organizationId: number;
  organizationName?: string | null;

  name: string;
  code: string;
  description?: string | null;

  daysPerYear: number;
  carryForwardAllowed: boolean;
  maxCarryForwardDays?: number | null;
  requiresApproval: boolean;

  active: boolean;

  createdAt?: string | null;
  createdBy?: number | null;
  updatedAt?: string | null;
  updatedBy?: number | null;
}

export interface LeaveTypeRequest {
  organizationId: number;
  name: string;
  code: string;
  description?: string | null;
  daysPerYear: number;
  carryForwardAllowed: boolean;
  maxCarryForwardDays?: number | null;
  requiresApproval: boolean;
  active?: boolean;
}

export interface LeaveTypeUpdateRequest {
  organizationId?: number;
  name?: string;
  code?: string;
  description?: string | null;
  daysPerYear?: number;
  carryForwardAllowed?: boolean;
  maxCarryForwardDays?: number | null;
  requiresApproval?: boolean;
  active?: boolean;
}

export interface LeaveTypePageResponse {
  content: LeaveType[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}
