import { Routes } from '@angular/router';

export const FEES_ROUTES: Routes = [
  {
    path: 'categories',
    loadComponent: () =>
      import('./fee-category/fee-category-list')
        .then(m => m.FeeCategoryListComponent)
  },
   {
      path: 'structures',
      loadComponent: () =>
        import('./fee-structure/components/fee-structure-list')
          .then(m => m.FeeStructureListComponent)
    },
  {
    path: 'assignments',
    loadComponent: () =>
      import('./fee-assignment/fee-assignment.component')
        .then(m => m.FeeAssignmentComponent)
  },
  {
    path: 'due-generation',
    loadComponent: () =>
      import('./fee-dues/fee-dues.component')
        .then(m => m.FeeDuesComponent)
  },
  {
    path: 'collect',
    loadComponent: () =>
      import('./collect-fees/collect-fees.component')
        .then(m => m.CollectFeesComponent)
  },
  {
    path: 'payment-history',
    loadComponent: () =>
      import('./payment-history/payment-history.component')
        .then(m => m.PaymentHistoryComponent)
  },
  {
      path: 'scholarships',
      loadComponent: () =>
        import('./discount-scholarships/discount-scholarships.component')
          .then(m => m.DiscountScholarshipsComponent)
  },
  {
    path: 'refunds',
    loadComponent: () =>
      import('./refunds/refunds.component')
        .then(m => m.RefundsComponent)
  },
  {
    path: 'invoices-receipts',
    loadComponent: () =>
      import('./invoices-receipts/invoices-receipts.component')
        .then(m => m.InvoicesReceiptsComponent)
  },
  {
      path: 'reports',
      loadComponent: () =>
        import('./finance-reports/finance-reports.component')
          .then(m => m.FinanceReportsComponent)
    },
    {
        path: 'online-payments',
        loadComponent: () =>
          import('./online-payments/online-payments.component')
            .then(m => m.OnlinePaymentsComponent)
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'categories'
  }
];
