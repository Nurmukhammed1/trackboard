import { Routes } from '@angular/router';

import { DashboardApi } from './data-access/dashboard-api';
import { DashboardStore } from './data-access/dashboard-store';
import { DashboardPage } from './pages/dashboard-page/dashboard-page';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    providers: [DashboardApi, DashboardStore], // feature-scoped (hierarchical DI)
    component: DashboardPage,
  },
];
