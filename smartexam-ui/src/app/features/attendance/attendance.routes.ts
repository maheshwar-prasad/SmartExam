
import { Routes } from '@angular/router';

import { StudentAttendanceListComponent } from './student-attendance/components/student-attendance-list/student-attendance-list';
import { StudentAttendanceFormComponent } from './student-attendance/components/student-attendance-form/student-attendance-form';
import { StudentAttendanceViewComponent } from './student-attendance/components/student-attendance-view/student-attendance-view';

import { TeacherAttendanceListComponent } from './teacher-attendance/components/teacher-attendance-list/teacher-attendance-list';
import { TeacherAttendanceFormComponent } from './teacher-attendance/components/teacher-attendance-form/teacher-attendance-form';
import { TeacherAttendanceViewComponent } from './teacher-attendance/components/teacher-attendance-view/teacher-attendance-view';
import { DailyAttendanceListComponent } from './daily-attendance/components/daily-attendance-list/daily-attendance-list';
import { AttendanceRegisterListComponent } from './attendance-register/components/attendance-register-list/attendance-register-list';
import { LeaveRequestListComponent } from './leave-requests/components/leave-request-list/leave-request-list';
import { MyLeaveRequestsComponent } from './leave-requests/components/my-leave-requests/my-leave-requests';
import { AttendanceReportsListComponent } from './attendance-reports/components/attendance-reports-list/attendance-reports-list';
import { AttendanceSettingsComponent } from './attendance-settings/components/attendance-settings/attendance-settings';

export const ATTENDANCE_ROUTES: Routes = [

  // ==========================================
  // STUDENT ATTENDANCE
  // ==========================================

  {
    path: 'student-attendance',
    component: StudentAttendanceListComponent
  },
  {
    path: 'student-attendance/new',
    component: StudentAttendanceFormComponent
  },
  {
    path: 'student-attendance/:id/edit',
    component: StudentAttendanceFormComponent
  },
  {
    path: 'student-attendance/:id',
    component: StudentAttendanceViewComponent
  },

  // ==========================================
  // STAFF ATTENDANCE (TEACHING + NON-TEACHING)
  // ==========================================

  {
    path: 'teacher-attendance',
    component: TeacherAttendanceListComponent
  },
  {
    path: 'teacher-attendance/new',
    component: TeacherAttendanceFormComponent
  },
  {
    path: 'teacher-attendance/:id/edit',
    component: TeacherAttendanceFormComponent
  },
  {
    path: 'teacher-attendance/:id',
    component: TeacherAttendanceViewComponent
  },
  {
    path: 'daily-attendance',
    component: DailyAttendanceListComponent
  },
   {
      path: 'attendance-register',
      component: AttendanceRegisterListComponent
    },
  {
    path: 'leave',
    component: LeaveRequestListComponent
  },
  {
    path: 'my-leave-requests',
    component: MyLeaveRequestsComponent
  },
  {
    path: 'reports',
    component: AttendanceReportsListComponent
  },
  {
    path: 'settings',
    component: AttendanceSettingsComponent
  }

];
