export interface TimetableGenerationRequest {
  academicSessionId: number;
}

export interface GeneratedTimetableSlot {
  assignmentId: number;
  teacherId: number;
  teacherName: string;
  subjectId: number;
  subjectName: string;
  classRoomId: number;
  classRoomName: string;
  sectionId: number;
  sectionName: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  roomNumber?: string | null;
  source: 'EXISTING' | 'GENERATED' | string;
}

export interface UnscheduledRequirement {
  assignmentId: number;
  subjectName: string;
  teacherName: string;
  classRoomName: string;
  sectionName: string;
  requiredPeriods: number;
  scheduledPeriods: number;
  unscheduledPeriods: number;
}

export interface TimetableGenerationResponse {
  academicSessionId: number;
  status: string;
  totalRequiredPeriods: number;
  scheduledPeriods: number;
  unscheduledPeriods: number;
  slots: GeneratedTimetableSlot[];
  unscheduledRequirements: UnscheduledRequirement[];
  warnings: string[];
}
