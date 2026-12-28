export type DailyAttendanceType = 'STUDENT' | 'STAFF';

export type DailyAttendanceStatus =
  | 'PRESENT'
  | 'ABSENT'
  | 'HALF_DAY'
  | 'ON_LEAVE'
  | 'HOLIDAY'
  | 'WEEKLY_OFF'
  | 'NOT_MARKED';

export interface DailyAttendanceRecord {
  id: number;
  personId: number;
  personName: string;
  personCode: string;
  type: DailyAttendanceType;
  className?: string;
  sectionName?: string;
  employeeType?: string;
  attendanceDate: string;
  status: DailyAttendanceStatus;
  checkInTime?: string;
  checkOutTime?: string;
  remarks?: string;
}

export interface DailyAttendanceSummary {
  total: number;
  present: number;
  absent: number;
  onLeave: number;
  notMarked: number;
  halfDay: number;
}
