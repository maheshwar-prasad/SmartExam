export interface TeacherSubjectAssignment {

  id: number;

  teacherId: number;
  teacherName?: string;

  subjectId: number;
  subjectName?: string;

  classRoomId: number;
  classRoomName?: string;

  sectionId: number;
  sectionName?: string;

  academicSessionId: number;
  academicSessionName?: string;

  classTeacher: boolean;

  active: boolean;

  organizationId: number;
  organizationName?: string;

  createdAt?: string;
  updatedAt?: string;
}


export interface TeacherSubjectAssignmentRequest {

  teacherId: number;

  subjectId: number;

  classRoomId: number;

  sectionId: number;

  academicSessionId: number;

  classTeacher: boolean;

 // organizationId: number;
}


export interface TeacherSubjectAssignmentUpdateRequest {

  teacherId?: number;

  subjectId?: number;

  classRoomId?: number;

  sectionId?: number;

  academicSessionId?: number;

  classTeacher?: boolean;

  active?: boolean;

  organizationId?: number;
}


export interface TeacherSubjectAssignmentSearchRequest {

  keyword?: string;

  organizationId?: number;

  active?: boolean;

  teacherId?: number;

  subjectId?: number;

  classRoomId?: number;

  sectionId?: number;

  academicSessionId?: number;

  page?: number;

  size?: number;

  sortBy?: string;

  direction?: 'ASC' | 'DESC';
}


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
