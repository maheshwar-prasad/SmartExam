export type AcademicEventType =
  | 'EXAM'
  | 'HOLIDAY'
  | 'SCHOOL_EVENT'
  | 'ASSIGNMENT'
  | 'ACADEMIC'
  | 'OTHER';

export interface AcademicCalendar {
  id: number;
  organizationId: number;
  academicSessionId: number;
  academicSessionName?: string;
  title: string;
  eventType: AcademicEventType | string;
  startDate: string;
  endDate: string;
  description?: string;
  location?: string;
  allDay: boolean;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AcademicCalendarRequest {
  academicSessionId: number;
  title: string;
  eventType: AcademicEventType | string;
  startDate: string;
  endDate: string;
  description?: string;
  location?: string;
  allDay: boolean;
  active: boolean;
}
