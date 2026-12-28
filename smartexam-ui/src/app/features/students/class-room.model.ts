export interface ClassRoom {

  id: number;

  name: string;

  code: string;

  displayOrder: number;

  capacity?: number;

  description?: string;

  active: boolean;

  organizationId: number;

  organizationName: string;

  academicSessionId?: number;

  academicSessionName?: string;
}
