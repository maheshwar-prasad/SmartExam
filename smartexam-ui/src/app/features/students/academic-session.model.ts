export interface AcademicSession {

  id: number;

  name: string;

  code?: string;

  startDate?: string;

  endDate?: string;

  currentSession?: boolean;

  description?: string;

  organizationName?: string;

  active: boolean;
}
