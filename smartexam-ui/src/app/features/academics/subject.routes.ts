import { Routes } from '@angular/router';

export const SUBJECT_ROUTES: Routes = [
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
    }
];
