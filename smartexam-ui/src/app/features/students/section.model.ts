export interface Section {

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

  classRoomId: number;

  classRoomName: string;
}
