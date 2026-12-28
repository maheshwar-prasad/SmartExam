export interface Syllabus {
  id: number;

  organizationId: number;
  organizationName?: string;

  curriculumId: number;
  curriculumName?: string;
  curriculumCode?: string;

  classSubjectId: number;

  subjectId?: number;
  subjectName?: string;
  subjectCode?: string;

  title: string;
  chapterName: string;
  topicName?: string;
  description?: string;

  sequenceNo: number;
  estimatedHours?: number;

  active: boolean;

  createdAt?: string;
  createdBy?: number;
  updatedAt?: string;
  updatedBy?: number;
}

export interface SyllabusRequest {
  organizationId: number;
  curriculumId: number;
  classSubjectId: number;
  title: string;
  chapterName: string;
  topicName?: string;
  description?: string;
  sequenceNo: number;
  estimatedHours?: number;
  active?: boolean;
}

export interface SyllabusUpdateRequest {
  organizationId: number;
  curriculumId: number;
  classSubjectId: number;
  title: string;
  chapterName: string;
  topicName?: string;
  description?: string;
  sequenceNo: number;
  estimatedHours?: number;
  active?: boolean;
}
