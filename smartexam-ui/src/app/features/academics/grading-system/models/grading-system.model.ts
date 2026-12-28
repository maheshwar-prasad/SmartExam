export interface GradingSystemGrade {
  id?: number;
  grade: string;
  minimumPercentage: number;
  maximumPercentage: number;
  gradePoint: number | null;
  remarks: string;
  passing: boolean;
  displayOrder: number;
}

export interface GradingSystem {
  id: number;
  organizationId: number;
  name: string;
  code: string;
  description?: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
  grades: GradingSystemGrade[];
}

export interface GradingSystemRequest {
  organizationId: number;
  name: string;
  code: string;
  description?: string;
  active: boolean;
  grades: GradingSystemGrade[];
}
