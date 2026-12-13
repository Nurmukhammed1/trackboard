import { Routes } from '@angular/router';

import { SettingsStore } from './data-access/settings-store';
import { SettingsPage } from './pages/settings-page/settings-page';

export const SETTINGS_ROUTES: Routes = [
  {
    path: '',
    providers: [SettingsStore], // feature-scoped (hierarchical DI)
    component: SettingsPage,
  },
];
