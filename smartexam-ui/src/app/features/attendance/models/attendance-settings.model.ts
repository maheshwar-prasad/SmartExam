
export interface AttendanceSettings {
  id?: number;
  organizationId?: number;

  studentAttendanceEnabled: boolean;
  staffAttendanceEnabled: boolean;

  allowFutureAttendance: boolean;
  allowAttendanceEditing: boolean;

  workingDays: string[];
  weeklyHolidays: string[];

  lateAfter: string;
  halfDayAfter: string;

  notifyOnAbsence: boolean;
  notifyOnLate: boolean;
}
