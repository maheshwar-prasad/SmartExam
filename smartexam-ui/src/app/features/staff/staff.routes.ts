import {
  Routes
} from '@angular/router';

export const STAFF_ROUTES: Routes = [
   {
      path: '',
      pathMatch: 'full',
      redirectTo: 'directory'
    },
  {
    path: 'directory',
    loadComponent: () =>
      import(
        './directory/components/staff-list/staff-list'
      ).then(
        component =>
          component.StaffListComponent
      )
  },
  {
      path: 'directory/create',
      loadComponent: () =>
        import('./directory/components/staff-form/staff-form')
          .then(component => component.StaffFormComponent)
    },

    {
      path: 'directory/edit/:id',
      loadComponent: () =>
        import('./directory/components/staff-form/staff-form')
          .then(component => component.StaffFormComponent)
    },

    {
      path: 'directory/view/:id',
      loadComponent: () =>
        import('./directory/components/staff-view/staff-view')
          .then(component => component.StaffViewComponent)
    },
   // ==========================================================
    // TEACHERS
    // ==========================================================

    {
      path: 'teachers',
      loadComponent: () =>
        import('./teacher/components/teacher-list/teacher-list')
          .then(m => m.TeacherListComponent)
    },

    {
      path: 'teachers/create',
      loadComponent: () =>
        import('./teacher/components/teacher-form/teacher-form')
          .then(m => m.TeacherFormComponent)
    },

    {
      path: 'teachers/edit/:id',
      loadComponent: () =>
        import('./teacher/components/teacher-form/teacher-form')
          .then(m => m.TeacherFormComponent)
    },

    {
      path: 'teachers/view/:id',
      loadComponent: () =>
        import('./teacher/components/teacher-view/teacher-view')
          .then(m => m.TeacherViewComponent)
    },
    // ==========================================================
    // TEACHER DOCUMENTS
    // ==========================================================

    {
      path: 'teachers/:teacherId/documents',

      loadComponent: () =>
        import(
          './document/components/teacher-document-list/teacher-document-list'
        ).then(
          m => m.TeacherDocumentListComponent
        )
    },

  {
    path: 'teacher-subject-assignments',
    loadComponent: () =>
      import(
        './teacher-subject-assignment/components/teacher-subject-assignment-list/teacher-subject-assignment-list'
      ).then(
        m => m.TeacherSubjectAssignmentListComponent
      )
  },

  {
    path: 'teacher-subject-assignments/create',
    loadComponent: () =>
      import(
        './teacher-subject-assignment/components/teacher-subject-assignment-form/teacher-subject-assignment-form'
      ).then(
        m => m.TeacherSubjectAssignmentFormComponent
      )
  },

  {
    path: 'teacher-subject-assignments/view/:id',
    loadComponent: () =>
      import(
        './teacher-subject-assignment/components/teacher-subject-assignment-view/teacher-subject-assignment-view'
      ).then(
        m => m.TeacherSubjectAssignmentViewComponent
      )
  },

  {
    path: 'teacher-subject-assignments/edit/:id',
    loadComponent: () =>
      import(
        './teacher-subject-assignment/components/teacher-subject-assignment-form/teacher-subject-assignment-form'
      ).then(
        m => m.TeacherSubjectAssignmentFormComponent
      )
  },
  {
    path: 'teacher-timetable',
    loadComponent: () =>
      import('./teacher-timetable/components/teacher-timetable-list/teacher-timetable-list')
        .then(m => m.TeacherTimetableListComponent)
  },

  {
    path: 'teacher-timetable/create',
    loadComponent: () =>
      import('./teacher-timetable/components/teacher-timetable-form/teacher-timetable-form')
        .then(m => m.TeacherTimetableFormComponent)
  },

  {
    path: 'teacher-timetable/view/:id',
    loadComponent: () =>
      import('./teacher-timetable/components/teacher-timetable-view/teacher-timetable-view')
        .then(m => m.TeacherTimetableViewComponent)
  },

  {
    path: 'teacher-timetable/edit/:id',
    loadComponent: () =>
      import('./teacher-timetable/components/teacher-timetable-form/teacher-timetable-form')
        .then(m => m.TeacherTimetableFormComponent)
  },
  {
    path: 'leave/leave-type',
    loadComponent: () =>
      import('./leave/leave-type/components/leave-type-list/leave-type-list')
        .then(m => m.LeaveTypeListComponent)
  },
  {
    path: 'leave/leave-types/create',
    loadComponent: () =>
      import('./leave/leave-type/components/leave-type-form/leave-type-form')
        .then(m => m.LeaveTypeFormComponent)
  },
  {
    path: 'leave/leave-types/edit/:id',
    loadComponent: () =>
      import('./leave/leave-type/components/leave-type-form/leave-type-form')
        .then(m => m.LeaveTypeFormComponent)
  },
  {
    path: 'leave/leave-types/view/:id',
    loadComponent: () =>
      import('./leave/leave-type/components/leave-type-view/leave-type-view')
        .then(m => m.LeaveTypeViewComponent)
  },
  {
    path: 'document-types',
    loadComponent: () =>
      import('./document/components/document-type-list/document-type-list')
        .then(m => m.DocumentTypeListComponent)
  },

  {
    path: 'document-types/create',
    loadComponent: () =>
      import('./document/components/document-type-form/document-type-form')
        .then(m => m.DocumentTypeFormComponent)
  },

  {
    path: 'document-types/view/:id',
    loadComponent: () =>
      import('./document/components/document-type-view/document-type-view')
        .then(m => m.DocumentTypeViewComponent)
  },

  {
    path: 'document-types/edit/:id',
    loadComponent: () =>
      import('./document/components/document-type-form/document-type-form')
        .then(m => m.DocumentTypeFormComponent)
  },


  {
    path: 'documents',
    loadComponent: () =>
      import('./document/components/document-list/document-list')
        .then(m => m.DocumentListComponent)
  },

  {
    path: 'documents/create',
    loadComponent: () =>
      import('./document/components/document-form/document-form')
        .then(m => m.DocumentFormComponent)
  },

  {
    path: 'documents/view/:id',
    loadComponent: () =>
      import('./document/components/document-view/document-view')
        .then(m => m.DocumentViewComponent)
  },

  {
    path: 'documents/edit/:id',
    loadComponent: () =>
      import('./document/components/document-form/document-form')
        .then(m => m.DocumentFormComponent)
  }
];
