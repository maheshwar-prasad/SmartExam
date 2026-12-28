import { Routes } from '@angular/router';

export const ACADEMICS_ROUTES: Routes = [

  {
      path: 'subjects',
      loadComponent: () =>
        import('./subject/components/subject-list/subject-list')
          .then(m => m.SubjectComponent)
    },

    {
      path: 'subjects/create',
      loadComponent: () =>
        import('./subject/components/subject-form/subject-form')
          .then(m => m.SubjectFormComponent)
    },

    {
      path: 'subjects/edit/:id',
      loadComponent: () =>
        import('./subject/components/subject-form/subject-form')
          .then(m => m.SubjectFormComponent)
    },
      // =========================================================
      // VIEW SUBJECT
      // =========================================================
      {
        path: 'subjects/view/:id',
        loadComponent: () =>
          import('./subject/components/subject-view/subject-view')
            .then(m => m.SubjectViewComponent)
      },
      // =========================================================
      // Classes
      // =========================================================
      {
        path: 'classes',
        loadComponent: () =>
          import('./class-room/components/class-room-list/class-room-list')
          .then(m => m.ClassRoomListComponent)
      },
      {
        path: 'classes/create',
        loadComponent: () =>
          import('./class-room/components/class-room-form/class-room-form')
          .then(m => m.ClassRoomFormComponent)
      },
      {
        path: 'classes/view/:id',
        loadComponent: () =>
          import('./class-room/components/class-room-view/class-room-view')
          .then(m => m.ClassRoomViewComponent)
      },
      {
        path: 'classes/edit/:id',
        loadComponent: () =>
          import('./class-room/components/class-room-form/class-room-form')
          .then(m => m.ClassRoomFormComponent)
      },
     // ============================================================
      // CLASS SUBJECTS
      // ============================================================

      {
        path: 'class-subjects',
        loadComponent: () =>
          import('./class-subject/components/class-subject-list/class-subject-list')
            .then(m => m.ClassSubjectListComponent)
      },

      {
        path: 'class-subjects/create',
        loadComponent: () =>
          import('./class-subject/components/class-subject-form/class-subject-form')
            .then(m => m.ClassSubjectFormComponent)
      },

      {
        path: 'class-subjects/view/:id',
        loadComponent: () =>
          import('./class-subject/components/class-subject-view/class-subject-view')
            .then(m => m.ClassSubjectViewComponent)
      },

      {
        path: 'class-subjects/edit/:id',
        loadComponent: () =>
          import('./class-subject/components/class-subject-form/class-subject-form')
            .then(m => m.ClassSubjectFormComponent)
      },
    {
      path: 'sections',
      loadComponent: () =>
        import('./section/components/section-list/section-list')
          .then(m => m.SectionListComponent)
    },

    {
      path: 'sections/create',
      loadComponent: () =>
        import('./section/components/section-form/section-form')
          .then(m => m.SectionFormComponent)
    },

    {
      path: 'sections/view/:id',
      loadComponent: () =>
        import('./section/components/section-view/section-view')
          .then(m => m.SectionViewComponent)
    },

    {
      path: 'sections/edit/:id',
      loadComponent: () =>
        import('./section/components/section-form/section-form')
          .then(m => m.SectionFormComponent)
    },
    {
      path: 'curriculums',
      loadComponent: () =>
        import(
          './curriculum/components/curriculum-list/curriculum-list'
        ).then(
          m => m.CurriculumListComponent
        )
    },

    {
      path: 'curriculums/create',
      loadComponent: () =>
        import(
          './curriculum/components/curriculum-form/curriculum-form'
        ).then(
          m => m.CurriculumFormComponent
        )
    },

    {
      path: 'curriculums/view/:id',
      loadComponent: () =>
        import(
          './curriculum/components/curriculum-view/curriculum-view'
        ).then(
          m => m.CurriculumViewComponent
        )
    },

    {
      path: 'curriculums/edit/:id',
      loadComponent: () =>
        import(
          './curriculum/components/curriculum-form/curriculum-form'
        ).then(
          m => m.CurriculumFormComponent
        )
    },

    {
      path: 'curriculums/:id/subjects/create',
      loadComponent: () =>
        import(
          './curriculum/components/curriculum-subject-form/curriculum-subject-form'
        ).then(
          m => m.CurriculumSubjectFormComponent
        )
    },
    {
      path: 'syllabus',
      loadComponent: () =>
        import(
          './syllabus/components/syllabus-list/syllabus-list'
          ).then(m => m.SyllabusListComponent)
    },
    {
      path: 'syllabus/create',
      loadComponent: () =>
        import('./syllabus/components/syllabus-form/syllabus-form')
          .then(m => m.SyllabusFormComponent)
    },
    {
      path: 'syllabus/view/:id',
      loadComponent: () =>
        import('./syllabus/components/syllabus-view/syllabus-view')
          .then(m => m.SyllabusViewComponent)
    },
    {
      path: 'syllabus/edit/:id',
      loadComponent: () =>
        import('./syllabus/components/syllabus-form/syllabus-form')
          .then(m => m.SyllabusFormComponent)
    },
    {
      path: 'academic-structures',
      loadComponent: () =>
        import('./academic-structure/components/academic-structure-list/academic-structure-list')
          .then(m => m.AcademicStructureListComponent)
    },
    {
      path: 'academic-structures/create',
      loadComponent: () =>
        import('./academic-structure/components/academic-structure-form/academic-structure-form')
          .then(m => m.AcademicStructureFormComponent)
    },
    {
      path: 'academic-structures/view/:id',
      loadComponent: () =>
        import('./academic-structure/components/academic-structure-view/academic-structure-view')
          .then(m => m.AcademicStructureViewComponent)
    },
    {
      path: 'academic-structures/edit/:id',
      loadComponent: () =>
        import('./academic-structure/components/academic-structure-form/academic-structure-form')
          .then(m => m.AcademicStructureFormComponent)
    },
    {
      path: 'grading-systems',
      loadComponent: () =>
        import('./grading-system/components/grading-system-list/grading-system-list')
          .then(m => m.GradingSystemListComponent)
    },
    {
      path: 'grading-systems/create',
      loadComponent: () =>
      import('./grading-system/components/grading-system-form/grading-system-form')
        .then(m => m.GradingSystemFormComponent)
    },
     {
       path: 'grading-systems/edit/:id',
       loadComponent: () =>
         import('./grading-system/components/grading-system-form/grading-system-form')
           .then(m => m.GradingSystemFormComponent)
     },
   {
     path: 'grading-systems/view/:id',
     loadComponent: () =>
       import('./grading-system/components/grading-system-view/grading-system-view')
         .then(m => m.GradingSystemViewComponent)
   },
    {
      path: 'academic-calendar',
      loadComponent: () =>
        import('./academic-calendar/components/academic-calendar-list/academic-calendar-list')
          .then(m => m.AcademicCalendarListComponent)
    },
    {
      path: 'academic-calendar/create',
      loadComponent: () =>
        import('./academic-calendar/components/academic-calendar-form/academic-calendar-form')
          .then(m => m.AcademicCalendarFormComponent)
    },
    {
      path: 'academic-calendar/edit/:id',
      loadComponent: () =>
        import('./academic-calendar/components/academic-calendar-form/academic-calendar-form')
          .then(m => m.AcademicCalendarFormComponent)
    },
    {
      path: 'academic-calendar/view/:id',
      loadComponent: () =>
        import('./academic-calendar/components/academic-calendar-view/academic-calendar-view')
          .then(m => m.AcademicCalendarViewComponent)
    },
   // ========================================================

   // Subject wise Exam

   // ==========================================================
   // =========================================================
   // EXAM SUBJECT SCHEDULING
   // =========================================================

   {
     path: 'exam-subjects',
     loadComponent: () =>
       import(
         './exam-subject/components/exam-subject-list/exam-subject-list'
       ).then(m => m.ExamSubjectListComponent)
   },
     // =========================================================
        // CLASS TIMETABLE
        // =========================================================
        {
          path: 'class-timetable',
          loadComponent: () =>
            import(
              './class-timetable/components/class-timetable-list/class-timetable-list'
            ).then(m => m.ClassTimetableListComponent)
        },
      {
        path: 'class-timetable/create',
        loadComponent: () =>
          import(
            '../staff/teacher-timetable/components/teacher-timetable-form/teacher-timetable-form'
          ).then(m => m.TeacherTimetableFormComponent)
      },
     {
       path: 'class-timetable/view/:id',
       loadComponent: () =>
         import(
           '../staff/teacher-timetable/components/teacher-timetable-view/teacher-timetable-view'
         ).then(m => m.TeacherTimetableViewComponent)
     },
      {
        path: 'class-timetable/edit/:id',
        loadComponent: () =>
          import(
            '../staff/teacher-timetable/components/teacher-timetable-form/teacher-timetable-form'
          ).then(m => m.TeacherTimetableFormComponent)
      },
    {
      path: 'room-timetable',
      loadComponent: () =>
        import(
          './room-timetable/components/room-timetable-list/room-timetable-list'
        ).then(m => m.RoomTimetableListComponent)
    },
    {
      path: 'room-timetable/create',
      loadComponent: () =>
        import(
          '../staff/teacher-timetable/components/teacher-timetable-form/teacher-timetable-form'
        ).then(m => m.TeacherTimetableFormComponent)
    },
    {
      path: 'room-timetable/edit/:id',
      loadComponent: () =>
        import(
          '../staff/teacher-timetable/components/teacher-timetable-form/teacher-timetable-form'
        ).then(m => m.TeacherTimetableFormComponent)
    },
    {
      path: 'room-timetable/view/:id',
      loadComponent: () =>
        import(
          '../staff/teacher-timetable/components/teacher-timetable-view/teacher-timetable-view'
        ).then(m => m.TeacherTimetableViewComponent)
    },
    {
      path: 'timetable-configuration',
      loadComponent: () =>
        import(
          './timetable-configuration/components/timetable-configuration-form/timetable-configuration-form'
        ).then(m => m.TimetableConfigurationFormComponent)
    },
    {
      path: 'timetable-generator',
      loadComponent: () =>
        import(
          './timetable-generator/components/timetable-generator/timetable-generator'
        ).then(m => m.TimetableGeneratorComponent)
    },
    {
      path: 'timetable-conflicts',
      loadComponent: () =>
        import(
          './timetable-conflicts/components/timetable-conflict-list/timetable-conflict-list'
        ).then(m => m.TimetableConflictListComponent)
    }
  ]
