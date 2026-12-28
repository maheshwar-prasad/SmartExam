export interface Exam {
  id: number;
  organizationId: number;
  academicSessionId: number;
  academicSessionName?: string;
  classRoomId: number;
  classRoomName?: string;
  classRoomCode?: string;
  sectionId: number;
  sectionName?: string;
  sectionCode?: string;
  name: string;
  examType?: string;
  startDate: string;
  endDate: string;
  status?: string;
  active: boolean;
}

export interface ExamSubject {
  id: number;
  organizationId: number;
  examId: number;
  subjectId: number;
  examDate: string;
  startTime?: string;
  endTime?: string;
  maximumMarks: number;
  passingMarks: number;
  remarks?: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ExamSubjectRequest {
  organizationId: number;
  examId: number;
  subjectId: number;
  examDate: string;
  startTime?: string;
  endTime?: string;
  maximumMarks: number;
  passingMarks: number;
  remarks?: string;
}
