export type DayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';


/* =========================================================
   TIMETABLE RESPONSE
   Matches backend TimetableResponse
   ========================================================= */

export interface TeacherTimetable {

  id: number;

  teacherSubjectAssignmentId: number;

  teacherId: number;

  teacherCode?: string | null;

  teacherName?: string | null;

  subjectId: number;

  subjectCode?: string | null;

  subjectName?: string | null;

  academicSessionId: number;

  academicSessionName?: string | null;

  classRoomId: number;

  classRoomCode?: string | null;

  classRoomName?: string | null;

  sectionId: number;

  sectionCode?: string | null;

  sectionName?: string | null;

  dayOfWeek: DayOfWeek;

  startTime: string;

  endTime: string;

  roomNumber?: string | null;

  active: boolean;
}


/* =========================================================
   CREATE REQUEST
   Matches backend TimetableRequest
   ========================================================= */

export interface TeacherTimetableRequest {

  teacherSubjectAssignmentId: number;

  dayOfWeek: DayOfWeek;

  startTime: string;

  endTime: string;

  roomNumber?: string | null;
}


/* =========================================================
   UPDATE REQUEST
   Matches backend TimetableUpdateRequest
   ========================================================= */

export interface TeacherTimetableUpdateRequest {

  teacherSubjectAssignmentId?: number;

  dayOfWeek?: DayOfWeek;

  startTime?: string;

  endTime?: string;

  roomNumber?: string | null;

  active?: boolean;
}


/* =========================================================
   SEARCH REQUEST
   Matches backend TimetableSearchRequest
   ========================================================= */

export interface TeacherTimetableSearchRequest {

  keyword?: string;

  teacherSubjectAssignmentId?: number;

  teacherId?: number;

  subjectId?: number;

  academicSessionId?: number;

  classRoomId?: number;

  sectionId?: number;

  dayOfWeek?: DayOfWeek;

  startTime?: string;

  endTime?: string;

  active?: boolean;

  page?: number;

  size?: number;

  sortBy?: string;

  direction?: 'ASC' | 'DESC';
}


/* =========================================================
   PAGE RESPONSE
   ========================================================= */

export interface PageResponse<T> {

  content: T[];

  totalElements: number;

  totalPages: number;

  size: number;

  number: number;

  first: boolean;

  last: boolean;

  numberOfElements: number;

  empty: boolean;
}
