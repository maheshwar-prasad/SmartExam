import { Routes } from '@angular/router';

export const INSTITUTION_ROUTES: Routes = [

  {
    path: 'profile',
    loadComponent: () =>
      import('./organization-profile/organization-profile')
        .then(m => m.OrganizationProfile)
  },

  {
    path: 'profile/new',
    loadComponent: () =>
      import('./organization-profile/organization-form/organization-form')
        .then(m => m.OrganizationForm)
  },

  {
    path: 'profile/:id/edit',
    loadComponent: () =>
      import('./organization-profile/organization-form/organization-form')
        .then(m => m.OrganizationForm)
  },

  {
    path: 'academic-sessions',
    loadComponent: () =>
      import('./academic-session/academic-session')
        .then(m => m.AcademicSessionComponent)
  },

  {
    path: 'academic-sessions/new',
    loadComponent: () =>
      import('./academic-session/academic-session-form/academic-session-form')
        .then(m => m.AcademicSessionFormComponent)
  },

  {
    path: 'academic-sessions/edit/:id',
    loadComponent: () =>
      import('./academic-session/academic-session-form/academic-session-form')
        .then(m => m.AcademicSessionFormComponent)
  },

  {
    path: 'campuses',
    loadComponent: () =>
      import('./campus/campus')
        .then(m => m.CampusComponent)
  },

  {
    path: 'campuses/create',
    loadComponent: () =>
      import('./campus/campus-form/campus-form')
        .then(m => m.CampusFormComponent)
  },

  {
    path: 'campuses/edit/:id',
    loadComponent: () =>
      import('./campus/campus-form/campus-form')
        .then(m => m.CampusFormComponent)
  },

  {
    path: 'departments',
    loadComponent: () =>
      import('./department/department')
        .then(m => m.DepartmentComponent)
  },

  {
    path: 'departments/create',
    loadComponent: () =>
      import('./department/department-form/department-form')
        .then(m => m.DepartmentFormComponent)
  },

  {
    path: 'departments/edit/:id',
    loadComponent: () =>
      import('./department/department-form/department-form')
        .then(m => m.DepartmentFormComponent)
  },

  {
    path: 'programs',
    loadComponent: () =>
      import('./program/program')
        .then(m => m.ProgramComponent)
  },

  {
    path: 'programs/create',
    loadComponent: () =>
      import('./program/program-form/program-form')
        .then(m => m.ProgramFormComponent)
  },

  {
    path: 'programs/edit/:id',
    loadComponent: () =>
      import('./program/program-form/program-form')
        .then(m => m.ProgramFormComponent)
  },
  {
    path: 'programs/view/:id',
    loadComponent: () =>
      import('./program/program-view/program-view')
        .then(m => m.ProgramViewComponent)
  },
  {
    path: 'courses',
    loadComponent: () =>
      import('./courses/courses')
        .then(m => m.CourseComponent)
  },
  {
    path: 'courses/create',
    loadComponent: () =>
      import('./courses/courses-form/courses-form')
        .then(m => m.CourseFormComponent)
  },
  {
    path: 'courses/edit/:id',
    loadComponent: () =>
      import('./courses/courses-form/courses-form')
        .then(m => m.CourseFormComponent)
  },
  {
    path: 'courses/view/:id',
    loadComponent: () =>
      import('./courses/courses-view/courses-view')
        .then(m => m.CourseViewComponent)
  },
  {
    path: 'academic-years',
    loadComponent: () =>
      import('./academic-years/academic-year')
        .then(
          m => m.AcademicYearComponent
        )
  },
  {
    path: 'academic-years/create',
    loadComponent: () =>
      import(
        './academic-years/academic-years-form/academic-year-form'
      ).then(
        m => m.AcademicYearFormComponent
      )
  },
  {
    path: 'academic-years/edit/:id',
    loadComponent: () =>
      import(
        './academic-years/academic-years-form/academic-year-form'
      ).then(
        m => m.AcademicYearFormComponent
      )
  },
  {
      path: 'academic-years/view/:id',
      loadComponent: () =>
        import('./academic-years/academic-years-view/academic-year-view')
          .then(m => m.AcademicYearViewComponent)
    },
  {
    path: 'institution-settings',
    loadComponent: () =>
      import('./institution-settings/institution-settings')
        .then(
          module => module.InstitutionSettingsComponent
        )
  }

];
