import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { timer, map } from 'rxjs';
import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/auth/auth';
import { AsyncPipe } from '@angular/common';

import { OrganizationBrandingService } from
  '../../core/organization/organization-branding.service';


interface SubMenuItem {
  label: string;
  route: string;
}


interface MenuSection {
  label: string;
  icon: string;
  items: SubMenuItem[];
  roles: string[];
}


@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    AsyncPipe,
    DatePipe
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class SidebarComponent {
 readonly authService = inject(AuthService);

  private readonly brandingService =
    inject(OrganizationBrandingService);

  readonly branding$ = this.brandingService.branding$;

  private readonly router = inject(Router);
  readonly currentDateTime$ = timer(0, 1000).pipe(
    map(() => new Date())
  );


  // =========================================================
  // EXPANDED MENU
  // =========================================================

  expandedSection: string | null = null;


  // =========================================================
  // MENU
  // =========================================================

  readonly menuSections: MenuSection[] = [

    {
      label: 'INSTITUTION',
      icon: 'business',
      roles: ['ADMIN'],
      items: [
        {
          label: 'Organization Profile',
          route: '/institution/profile'
        },
        {
          label: 'Academic Sessions',
          route: '/institution/academic-sessions'
        },
        {
          label: 'Campuses',
          route: '/institution/campuses'
        },
        {
          label: 'Departments',
          route: '/institution/departments'
        },
        {
          label: 'Programs',
          route: '/institution/programs'
        },
        {
         label: 'Courses',
         route: '/institution/courses'
        },
        {
          label: 'Academic Years',
          route: '/institution/academic-years'
        },
        {
          label: 'Institution Settings',
          route: '/institution/institution-settings'
        }
      ]
    },


    {
      label: 'STUDENTS',
      icon: 'school',
      roles: ['ADMIN'],
      items: [
        {
          label: 'Student Directory',
          route: '/students'
        },
//         {
//           label: 'Student Admission',
//           route: '/students/admission'
//         },
        {
          label: 'Student Enrollment',
          route: '/students/enrollment'
        },
        {
          label: 'Student Promotion',
          route: '/students/promotion'
        },
        {
          label: 'Student Transfer',
          route: '/students/transfer'
        },
        {
          label: 'Student Profile',
          route: '/students/student-profile'
        },
        {
          label: 'Parent / Guardian',
          route: '/parent-guardians'
        },
        {
          label: 'Student Documents',
          route: '/students/documents'
        },
        {
          label: 'Student ID Cards',
          route: '/students/id-cards'
        },
        {
          label: 'Alumni',
          route: '/students/alumni'
        },
        {
          label: 'Withdrawn Students',
          route: '/students/withdrawn'
        }
      ]
    },


    {
      label: 'STAFF',
      icon: 'people',
      roles: ['ADMIN'],
      items: [
        {
          label: 'Teachers',
          route: '/staff/teachers'
        },
        {
          label: 'Staff Directory',
          route: '/staff/directory'
        },
        {
          label: 'Teacher Subject Assignment',
          route: '/staff/teacher-subject-assignments'
        },
        {
          label: 'Teacher Timetable',
          route: '/staff/teacher-timetable'
        },
        {
          label: 'Leave Management',
          route: '/staff/leave/leave-type'
        },
        {
          label: 'Staff Documents',
          route: '/staff/documents'
        },
        {
         label: 'Document Types',
         route: '/staff/document-types'
        }
      ]
    },


    {
      label: 'ACADEMICS',
      icon: 'menu_book',
      roles: ['ADMIN'],
      items: [
        {
          label: 'Classes',
          route: '/academics/classes'
        },
        {
          label: 'Sections',
          route: '/academics/sections'
        },
        {
          label: 'Subjects',
          route: '/academics/subjects'
        },
        {
          label: 'Class Subjects',
          route: '/academics/class-subjects'
        },
        {
          label: 'Curriculum',
          route: '/academics/curriculums'
        },
        {
          label: 'Syllabus',
          route: '/academics/syllabus'
        },
        {
          label: 'Academic Structure',
          route: '/academics/academic-structures'
        },
        {
          label: 'Grading System',
          route: '/academics/grading-systems'
        },
        {
          label: 'Academic Calendar',
          route: '/academics/academic-calendar'
        }
      ]
    },


    {
      label: 'ATTENDANCE',
      icon: 'fact_check',
      roles: ['ADMIN'],
      items: [
        {
          label: 'Student Attendance',
          route: '/attendance/student-attendance'
        },
        {
          label: 'Staff Attendance',
          route: '/attendance/teacher-attendance'
        },
        {
          label: 'Daily Attendance',
           route: '/attendance/daily-attendance'
        },
        {
          label: 'Attendance Register',
          route: '/attendance/attendance-register'
        },
        {
          label: 'Leave Requests',
          route: '/attendance/leave'
        },
        {
          label: 'My Leave Requests',
          route: '/attendance/my-leave-requests'
        },
        {
          label: 'Attendance Reports',
          route: '/attendance/reports'
        },
        {
          label: 'Attendance Settings',
          route: '/attendance/settings'
        }
      ]
    },
    {
      label: 'TIMETABLE',
      icon: 'calendar_month',
      roles: ['ADMIN'],
      items: [
        {
          label: 'Class Timetable',
          route: '/academics/class-timetable'
        },
        {
          label: 'Teacher Timetable',
          route: '/staff/teacher-timetable'
        },
        {
          label: 'Room Timetable',
          route: '/academics/room-timetable'
        },
        {
           label: 'Timetable Configuration',
           route: '/academics/timetable-configuration'
         },
         {
           label: 'Generate Timetable',
           route: '/academics/timetable-generator'
         },
        {
          label: 'Timetable Conflicts',
          route: '/academics/timetable-conflicts'
        },
        {
          label: 'Academic Calendar',
          route: '/academics/academic-calendar'
        },
      {
        label: 'Exam Subject Scheduling',
        route: '/academics/exam-subjects'
      }
      ]
    },
    {
      label: 'EXAMINATION',
      icon: 'assignment',
      roles: ['ADMIN'],
      items: [
        {
          label: 'Question Bank',
          route: '/questions'
        },
        {
          label: 'Exams',
          route: '/exams'
        },
        {
          label: 'Exam Schedule',
          route: '/exam-schedule'
        },
        {
          label: 'Exam Registration',
          route: '/exam-registration'
        },
        {
          label: 'Exam Hall / Rooms',
          route: '/exam-halls'
        },
        {
          label: 'Seating Arrangement',
          route: '/seating-arrangement'
        },
        {
          label: 'Invigilators',
          route: '/invigilators'
        },
        {
          label: 'Admit Cards',
          route: '/admit-cards'
        },
        {
          label: 'Exam Settings',
          route: '/exam-settings'
        }
      ]
    },


    {
      label: 'RESULTS',
      icon: 'analytics',
      roles: ['ADMIN'],
      items: [
        {
          label: 'Marks Entry',
          route: '/marks'
        },
        {
          label: 'Marks Verification',
          route: '/marks/verification'
        },
        {
          label: 'Grade Management',
          route: '/grades'
        },
        {
          label: 'Result Processing',
          route: '/results/process'
        },
        {
          label: 'Publish Results',
          route: '/results/publish'
        },
        {
          label: 'Report Cards',
          route: '/report-cards'
        },
        {
          label: 'Progress Reports',
          route: '/progress-reports'
        },
        {
          label: 'Rank / Merit List',
          route: '/results/rank'
        },
        {
          label: 'Result Analytics',
          route: '/results/analytics'
        },
        {
          label: 'Result History',
          route: '/results/history'
        }
      ]
    },


    {
      label: 'FEES & FINANCE',
      icon: 'payments',
      roles: ['ADMIN'],
      items: [
        {
          label: 'Fee Categories',
          route: '/fees/categories'
        },
        {
          label: 'Fee Structure',
          route: '/fees/structures'
        },
        {
          label: 'Student Fees',
          route: '/fees/assignments'
        },
        {
         label: 'Due Fees',
         route: '/fees/due-generation'
         },
        {
          label: 'Collect Fees',
          route: '/fees/collect'
        },
        {
          label: 'Online Payments',
          route: '/fees/online-payments'
        },
        {
          label: 'Payment History',
          route: '/fees/payment-history'
        },

        {
          label: 'Discounts / Scholarships',
          route: '/fees/scholarships'
        },
        {
          label: 'Refunds',
          route: '/fees/refunds'
        },
        {
          label: 'Invoices / Receipts',
          route: '/fees/invoices-receipts'
        },
        {
          label: 'Finance Reports',
          route: '/fees/reports'
        }
      ]
    },


    {
      label: 'LIBRARY',
      icon: 'local_library',
      roles: ['ADMIN'],
      items: [
        {
          label: 'Books',
          route: '/library/books'
        },
        {
          label: 'Categories',
          route: '/library/categories'
        },
        {
          label: 'Authors / Publishers',
          route: '/library/authors'
        },
        {
          label: 'Book Issue',
          route: '/library/issue'
        },
        {
          label: 'Book Return',
          route: '/library/return'
        },
        {
          label: 'Reservations',
          route: '/library/reservations'
        },
        {
          label: 'Fines',
          route: '/library/fines'
        },
        {
          label: 'Library Reports',
          route: '/library/reports'
        }
      ]
    },


    {
      label: 'TRANSPORT',
      icon: 'directions_bus',
      roles: ['ADMIN'],
      items: [
        {
          label: 'Vehicles',
          route: '/transport/vehicles'
        },
        {
          label: 'Drivers',
          route: '/transport/drivers'
        },
        {
          label: 'Routes',
          route: '/transport/routes'
        },
        {
          label: 'Stops',
          route: '/transport/stops'
        },
        {
          label: 'Student Transport',
          route: '/transport/students'
        },
        {
          label: 'Transport Fees',
          route: '/transport/fees'
        },
        {
          label: 'Transport Reports',
          route: '/transport/reports'
        }
      ]
    },


    {
      label: 'HOSTEL',
      icon: 'hotel',
      roles: ['ADMIN'],
      items: [
        {
          label: 'Hostels',
          route: '/hostel'
        },
        {
          label: 'Buildings',
          route: '/hostel/buildings'
        },
        {
          label: 'Rooms',
          route: '/hostel/rooms'
        },
        {
          label: 'Beds',
          route: '/hostel/beds'
        },
        {
          label: 'Hostel Allocation',
          route: '/hostel/allocation'
        },
        {
          label: 'Hostel Attendance',
          route: '/hostel/attendance'
        },
        {
          label: 'Hostel Fees',
          route: '/hostel/fees'
        },
        {
          label: 'Hostel Reports',
          route: '/hostel/reports'
        }
      ]
    },
//
//
//     {
//       label: 'COMMUNICATION',
//       icon: 'campaign',
//       roles: ['ADMIN'],
//       items: [
//         {
//           label: 'Notifications',
//           route: '/communication/notifications'
//         },
//         {
//           label: 'Announcements',
//           route: '/communication/announcements'
//         },
//         {
//           label: 'Email',
//           route: '/communication/email'
//         },
//         {
//           label: 'SMS',
//           route: '/communication/sms'
//         },
//         {
//           label: 'Push Notifications',
//           route: '/communication/push'
//         },
//         {
//           label: 'Parent Communication',
//           route: '/communication/parents'
//         },
//         {
//           label: 'Notification Templates',
//           route: '/communication/templates'
//         }
//       ]
//     },
//
//
//     {
//       label: 'AI & INTELLIGENCE',
//       icon: 'smart_toy',
//       roles: ['ADMIN'],
//       items: [
//         {
//           label: 'AI Chat',
//           route: '/ai/chat'
//         },
//         {
//           label: 'Question Generator',
//           route: '/ai/question-generator'
//         },
//         {
//           label: 'AI Document Management',
//           route: '/ai/documents'
//         },
//         {
//           label: 'RAG Assistant',
//           route: '/ai/rag'
//         },
//         {
//           label: 'Document Q&A',
//           route: '/ai/documents/qa'
//         },
//         {
//           label: 'Answer Evaluation',
//           route: '/ai/evaluation'
//         },
//         {
//           label: 'AI Explanations',
//           route: '/ai/explanations'
//         },
//         {
//           label: 'AI Summaries',
//           route: '/ai/summaries'
//         },
//         {
//           label: 'AI Usage',
//           route: '/ai/usage'
//         },
//         {
//           label: 'AI Settings',
//           route: '/ai/settings'
//         }
//       ]
//     },
//
//
//     {
//       label: 'REPORTS & ANALYTICS',
//       icon: 'bar_chart',
//       roles: ['ADMIN'],
//       items: [
//         {
//           label: 'Student Reports',
//           route: '/reports/students'
//         },
//         {
//           label: 'Attendance Reports',
//           route: '/reports/attendance'
//         },
//         {
//           label: 'Academic Reports',
//           route: '/reports/academic'
//         },
//         {
//           label: 'Examination Reports',
//           route: '/reports/examination'
//         },
//         {
//           label: 'Result Analytics',
//           route: '/reports/results'
//         },
//         {
//           label: 'Fee Reports',
//           route: '/reports/fees'
//         },
//         {
//           label: 'Teacher Reports',
//           route: '/reports/teachers'
//         },
//         {
//           label: 'Institution Dashboard',
//           route: '/reports/institution'
//         },
//         {
//           label: 'Custom Reports',
//           route: '/reports/custom'
//         }
//       ]
//     },
//
//
//     {
//       label: 'USERS & SECURITY',
//       icon: 'admin_panel_settings',
//       roles: ['ADMIN'],
//       items: [
//         {
//           label: 'Users',
//           route: '/users'
//         },
//         {
//           label: 'Roles',
//           route: '/roles'
//         },
//         {
//           label: 'Permissions',
//           route: '/permissions'
//         },
//         {
//           label: 'User Groups',
//           route: '/user-groups'
//         },
//         {
//           label: 'Login History',
//           route: '/login-history'
//         },
//         {
//           label: 'Audit Logs',
//           route: '/audit'
//         },
//         {
//           label: 'Security Settings',
//           route: '/security/settings'
//         }
//       ]
//     },
//
//
//     {
//       label: 'SYSTEM',
//       icon: 'settings',
//       roles: ['ADMIN'],
//       items: [
//         {
//           label: 'Organization Settings',
//           route: '/settings/organization'
//         },
//         {
//           label: 'General Settings',
//           route: '/settings/general'
//         },
//         {
//           label: 'Academic Settings',
//           route: '/settings/academic'
//         },
//         {
//           label: 'Examination Settings',
//           route: '/settings/examination'
//         },
//         {
//           label: 'Notification Settings',
//           route: '/settings/notifications'
//         },
//         {
//           label: 'Payment Settings',
//           route: '/settings/payment'
//         },
//         {
//           label: 'AI Settings',
//           route: '/settings/ai'
//         },
//         {
//           label: 'Integrations',
//           route: '/settings/integrations'
//         },
//         {
//           label: 'System Logs',
//           route: '/settings/logs'
//         }
//       ]
//     },
//
//
//     {
//       label: 'MY ACCOUNT',
//       icon: 'account_circle',
//       roles: ['ADMIN', 'STUDENT'],
//       items: [
//         {
//           label: 'My Profile',
//           route: '/profile'
//         },
//         {
//           label: 'Change Password',
//           route: '/change-password'
//         },
//         {
//           label: 'Notifications',
//           route: '/notifications'
//         }
//       ]
//     }

  ];


  // =========================================================
  // ROLE
  // =========================================================

  get role(): string {

    return this.authService
      .getRole()
      ?.toUpperCase()
      .replace('ROLE_', '') ?? '';
  }


  // =========================================================
  // VISIBLE MENU
  // =========================================================

  get visibleMenuSections(): MenuSection[] {

    return this.menuSections.filter(section =>
      section.roles.includes(this.role)
    );

  }


  // =========================================================
  // TOGGLE
  // =========================================================

  toggleSection(label: string): void {

    this.expandedSection =
      this.expandedSection === label
        ? null
        : label;

  }


  // =========================================================
  // CHECK EXPANDED
  // =========================================================

  isExpanded(label: string): boolean {

    return this.expandedSection === label;

  }


  // =========================================================
  // LOGOUT
  // =========================================================

  logout(): void {

    this.authService.logout();

    this.router.navigate(['/login']);

  }

}
