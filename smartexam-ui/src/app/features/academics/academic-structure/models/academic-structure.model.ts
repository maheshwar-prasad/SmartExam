export interface AcademicStructure {
  id: number;

  organizationId: number;
  organizationName?: string;

  academicSessionId: number;
  academicSessionName?: string;

  classRoomId: number;
  classRoomName?: string;
  classRoomCode?: string;

  sectionId: number;
  sectionName?: string;
  sectionCode?: string;

  name: string;
  code: string;
  description?: string;

  active: boolean;

  createdAt?: string;
  createdBy?: number;
  updatedAt?: string;
  updatedBy?: number;
}

export interface AcademicStructureRequest {
  organizationId: number;
  academicSessionId: number;
  classRoomId: number;
  sectionId: number;
  name: string;
  code: string;
  description?: string;
  active?: boolean;
}

export interface AcademicStructureUpdateRequest {
  organizationId: number;
  academicSessionId: number;
  classRoomId: number;
  sectionId: number;
  name: string;
  code: string;
  description?: string;
  active?: boolean;
}
