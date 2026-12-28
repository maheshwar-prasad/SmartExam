export type TimetableConflictType =
  | 'TEACHER'
  | 'CLASS_SECTION'
  | 'ROOM';

export interface TimetableConflict {
  conflictType: TimetableConflictType;
  description: string;
  dayOfWeek: string;

  conflictStartTime: string;
  conflictEndTime: string;

  firstTimetableId: number;
  firstAssignmentId: number;
  firstTeacherName: string;
  firstSubjectName: string;
  firstClassName: string;
  firstSectionName: string;
  firstRoomNumber?: string | null;

  secondTimetableId: number;
  secondAssignmentId: number;
  secondTeacherName: string;
  secondSubjectName: string;
  secondClassName: string;
  secondSectionName: string;
  secondRoomNumber?: string | null;
}

export interface TimetableConflictSummary {
  totalConflicts: number;
  teacherConflicts: number;
  classSectionConflicts: number;
  roomConflicts: number;
}
