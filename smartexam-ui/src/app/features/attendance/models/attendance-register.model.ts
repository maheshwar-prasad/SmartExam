export type AttendanceRegisterType = 'STUDENT' | 'STAFF';

export type AttendanceRegisterStatus =
  | 'PRESENT'
  | 'ABSENT'
  | 'LATE'
  | 'HALF_DAY'
  | 'ON_LEAVE'
  | 'HOLIDAY'
  | 'WEEKLY_OFF';

export interface AttendanceRegisterRecord {
  id: number;
  personId: number;
  personName: string;
  personCode: string;

  type: AttendanceRegisterType;
  attendanceDate: string;
  status: AttendanceRegisterStatus;

  className?: string;
  sectionName?: string;
  employeeType?: string;

  checkInTime?: string;
  checkOutTime?: string;
  remarks?: string;
}

export interface AttendanceRegisterSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  halfDay: number;
  onLeave: number;
}
