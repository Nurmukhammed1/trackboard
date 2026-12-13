import { Routes } from '@angular/router';

import { NotificationsPage } from './pages/notifications-page/notifications-page';

/**
 * The notifications feature has no services of its own:
 * notification state is global (core/notifications/NotificationStore),
 * because other parts of the app (tasks, sidebar) need it too.
 */
export const NOTIFICATIONS_ROUTES: Routes = [{ path: '', component: NotificationsPage }];
