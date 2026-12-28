export type ParentGuardianRelation =
  | 'FATHER'
  | 'MOTHER'
  | 'GUARDIAN'
  | 'GRANDFATHER'
  | 'GRANDMOTHER'
  | 'UNCLE'
  | 'AUNT'
  | 'SIBLING'
  | 'OTHER';

export interface ParentGuardian {
  id: number;
  organizationId?: number;

  firstName: string;
  lastName?: string;
  fullName?: string;

  mobile?: string;
  alternateMobile?: string;
  email?: string;

  occupation?: string;

  address?: string;
  city?: string;
  state?: string;
  pincode?: string;

  active: boolean;

  createdAt?: string;
  updatedAt?: string;
}

export interface ParentGuardianRequest {
  firstName: string;
  lastName?: string;

  mobile?: string;
  alternateMobile?: string;
  email?: string;

  occupation?: string;

  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface StudentParentGuardian {
  id: number;

  studentId: number;
  studentName?: string;

  parentGuardianId: number;
  parentGuardianName?: string;

  relation: ParentGuardianRelation;

  mobile?: string;
  email?: string;

  primaryContact: boolean;
  emergencyContact: boolean;

  remarks?: string;

  active: boolean;
}
