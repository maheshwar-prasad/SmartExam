import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [

  // =====================================================
  // AUTH
  // =====================================================

  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login')
        .then(m => m.LoginComponent)
  },

  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register')
        .then(m => m.Register)
  },


  // =====================================================
  // PROTECTED APPLICATION
  // =====================================================

  {
    path: '',
    canActivate: [authGuard],

    loadComponent: () =>
      import('./layout/main-layout/main-layout')
        .then(m => m.MainLayoutComponent),

    children: [

      // ===================================================
      // DASHBOARD
      // ===================================================

      {
        path: 'dashboard',

        loadComponent: () =>
          import('./features/dashboard/dashboard')
            .then(m => m.Dashboard)
      },


      // ===================================================
      // STUDENTS
      // =====================================================

      {
        path: 'students',

        children: [

          // Student Directory
          {
            path: '',

            loadComponent: () =>
              import(
                './features/students/student-list/student-list'
              )
                .then(m => m.StudentList)
          },
           // Student ID Cards
              {
                path: 'id-cards',
                loadComponent: () =>
                  import('./features/students/student-id-cards/student-id-card-list')
                    .then(m => m.StudentIdCardList)
              },
        // for Student Profile
           {
             path: 'student-profile',
             loadComponent: () =>
               import('./features/students/student-profile/student-profile-list')
                 .then(m => m.StudentProfileList)
           },

           {
             path: 'student-profile/:id/edit',
             loadComponent: () =>
               import('./features/students/student-profile/student-profile-edit')
                 .then(m => m.StudentProfileEdit)
           },

           {
             path: 'student-profile/:id',
             loadComponent: () =>
               import('./features/students/student-profile/student-profile')
                 .then(m => m.StudentProfile)
           },
          // Student Admission
          {
            path: 'admission',

            loadComponent: () =>
              import(
                './features/students/student-admission/student-admission'
              )
                .then(m => m.StudentAdmission)
          },
          // Student Edit
          {
            path: 'admission/:id',

            loadComponent: () =>
              import(
                './features/students/student-admission/student-admission'
              )
                .then(m => m.StudentAdmission)
          },
           {
             path: 'promotion',
             loadComponent: () =>
               import('./features/students/student-promotion/student-promotion')
                 .then(m => m.StudentPromotion)
           },
          // Student Enrollment
          {
            path: 'enrollment',

            loadComponent: () =>
              import(
                './features/students/student-enrollment/student-enrollment'
              )
                .then(m => m.StudentEnrollment)
          },
        // Create Enrollment
        {
          path: 'enrollment/new',

          loadComponent: () =>
            import(
              './features/students/student-enrollment/student-enrollment-form'
            )
              .then(m => m.StudentEnrollmentForm)
        },
          // Edit Enrollment
          {
            path: 'enrollment/:id/edit',

            loadComponent: () =>
              import(
                './features/students/student-enrollment/student-enrollment-form'
              )
                .then(m => m.StudentEnrollmentForm)
          },
          // View Enrollment
           {
                path: 'enrollment/:id',

                loadComponent: () =>
                  import(
                    './features/students/student-enrollment/student-enrollment-view'
                  )
                  .then(m => m.StudentEnrollmentView)
              },
            {
              path: 'transfer',
              loadComponent: () =>
                import('./features/students/student-transfer/student-transfer')
                  .then(m => m.StudentTransfer)
            },
          // ===================================================
          // STUDENT DOCUMENTS
          // ===================================================

          {
            path: 'documents',

            loadComponent: () =>
              import(
                './features/students/student-documents/student-documents'
              )
                .then(m => m.StudentDocuments)
          },
          {
            path: 'documents/:studentId',
            loadComponent: () =>
              import('./features/students/student-documents/student-document-view')
                .then(m => m.StudentDocumentView)
          },
          // MUST come before documents/:studentId
          {
            path: 'documents/upload',
            loadComponent: () =>
              import('./features/students/student-documents/student-document-upload')
                .then(m => m.StudentDocumentUpload)
          },

          // Student-specific upload
          {
            path: 'documents/:studentId/upload',
            loadComponent: () =>
              import('./features/students/student-documents/student-document-upload')
                .then(m => m.StudentDocumentUpload)
          },
        //  Student DOCUMENTS
          {
            path: 'documents',
            loadComponent: () =>
              import('./features/students/student-documents/student-document-list')
                .then(m => m.StudentDocumentList)
          },
          // ===================================================
          // ALUMNI
          // ===================================================

          {
            path: 'alumni',

            loadComponent: () =>
              import(
                './features/students/alumni/alumni-list/alumni-list'
              )
                .then(m => m.AlumniList)
          },

          {
            path: 'alumni/new',

            loadComponent: () =>
              import(
                './features/students/alumni/alumni-form/alumni-form'
              )
                .then(m => m.AlumniForm)
          },

          {
            path: 'alumni/:id/edit',

            loadComponent: () =>
              import(
                './features/students/alumni/alumni-form/alumni-form'
              )
                .then(m => m.AlumniForm)
          },

          {
            path: 'alumni/:id',

            loadComponent: () =>
              import(
                './features/students/alumni/alumni-view/alumni-view'
              )
                .then(m => m.AlumniView)
          },
          // ===================================================
          // WITHDRAWN STUDENTS
          // ===================================================
          {
            path: 'withdrawn',
            loadComponent: () =>
              import(
                './features/students/student-withdrawals/student-withdrawal-list/student-withdrawal-list'
              )
                .then(m => m.StudentWithdrawalList)
          },

          {
            path: 'withdrawn/new',
            loadComponent: () =>
              import(
                './features/students/student-withdrawals/student-withdrawal-form/student-withdrawal-form'
              )
                .then(m => m.StudentWithdrawalForm)
          },

          {
            path: 'withdrawn/:id/edit',
            loadComponent: () =>
              import(
                './features/students/student-withdrawals/student-withdrawal-form/student-withdrawal-form'
              )
                .then(m => m.StudentWithdrawalForm)
          },

          {
            path: 'withdrawn/:id',
            loadComponent: () =>
              import(
                './features/students/student-withdrawals/student-withdrawal-view/student-withdrawal-view'
              )
                .then(m => m.StudentWithdrawalView)
          },
          // View Student
          {
            path: ':id',

            loadComponent: () =>
              import(
                './features/students/student-view/student-view'
              )
                .then(m => m.StudentView)
          }
        ]
      },
      {
        path: 'institution',

        loadChildren: () =>
          import(
            './features/institution/institution.routes'
          ).then(
            m => m.INSTITUTION_ROUTES
          )
      },
      // ===================================================
      // Staff
      // ===================================================
    {
      path: 'staff',
      loadChildren: () =>
        import('./features/staff/staff.routes')
          .then(
            routes => routes.STAFF_ROUTES
          )
    },
        // ===================================================
        // ACADEMICS
        // ===================================================
      {
        path: 'academics',
        loadChildren: () =>
          import('./features/academics/academics.routes')
            .then(
              routes => routes.ACADEMICS_ROUTES
            )
      },

        // ===================================================
        // ATTENDANCE
        // ===================================================
      {
        path: 'attendance',
        loadChildren: () =>
          import('./features/attendance/attendance.routes')
            .then(
              routes => routes.ATTENDANCE_ROUTES
            )
      },

      // ===================================================
      // PARENT / GUARDIAN
      // ===================================================

      {
        path: 'parent-guardians',

        loadComponent: () =>
          import(
            './features/parent-guardians/parent-guardian-list'
          )
            .then(m => m.ParentGuardianList)
      },

      {
        path: 'parent-guardians/new',

        loadComponent: () =>
          import(
            './features/parent-guardians/parent-guardian-form'
          )
            .then(m => m.ParentGuardianForm)
      },

      {
        path: 'parent-guardians/:id/edit',

        loadComponent: () =>
          import(
            './features/parent-guardians/parent-guardian-form'
          )
            .then(m => m.ParentGuardianForm)
      },
      {
        path: 'parent-guardians/:id',

        loadComponent: () =>
          import(
            './features/parent-guardians/parent-guardians'
            )
            .then(m => m.ParentGuardianView)
      },
        // ===================================================
        // FEES
        // ===================================================
      // FEES & FINANCE
      // ===================================================
      {
        path: 'fees',
        loadChildren: () =>
          import('./features/fees/fees.routes')
            .then(m => m.FEES_ROUTES)
      },
   // ===================================================
     //LIBRARY Management
   // ===================================================
          {
            path: 'library',
            loadChildren: () =>
              import('./features/library/library.routes')
                .then(m => m.LIBRARY_ROUTES)
          },
          // ===================================================
         // TRANSPORT
         // ===================================================
         {
           path: 'transport',
           loadChildren: () =>
             import('./features/transport/transport.routes')
               .then(m => m.TRANSPORT_ROUTES)
         },
       // ===================================================
       // HOSTEL MANAGEMENT
       // ===================================================
      {
        path: 'hostel',
        loadChildren: () =>
        import('./features/hostel/hostel.routes')
          .then(m => m.HOSTEL_ROUTES)
      }
    ]
  },
  // =====================================================
  // FALLBACK
  // =====================================================

  {
    path: '**',
    redirectTo: 'dashboard'
  }

];
