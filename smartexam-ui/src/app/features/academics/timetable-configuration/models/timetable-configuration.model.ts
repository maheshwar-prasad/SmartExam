
export type DayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

export interface TimetableBreakRequest {
  breakName: string;
  startTime: string;
  endTime: string;
  displayOrder: number;
}

export interface TimetableBreakResponse
  extends TimetableBreakRequest {
  id: number;
}

export interface TimetableSubjectRequirementRequest {
  teacherSubjectAssignmentId: number;
  periodsPerWeek: number;
}

export interface TimetableSubjectRequirementResponse
  extends TimetableSubjectRequirementRequest {
  id: number;
  teacherId: number;
  teacherName: string;
  subjectId: number;
  subjectName: string;
  classRoomId: number;
  classRoomName: string;
  sectionId: number;
  sectionName: string;
}

export interface TimetableConfigurationRequest {
  academicSessionId: number;
  schoolStartTime: string;
  schoolEndTime: string;
  periodDurationMinutes: number;
  maxPeriodsPerDay: number;
  workingDays: DayOfWeek[];
  breaks: TimetableBreakRequest[];
  subjectRequirements: TimetableSubjectRequirementRequest[];
}

export interface TimetableConfigurationResponse
  extends TimetableConfigurationRequest {
  id: number;
  academicSessionName: string;
  active: boolean;
  breaks: TimetableBreakResponse[];
  subjectRequirements: TimetableSubjectRequirementResponse[];
}
