import { Component, inject } from '@angular/core';

import { NotificationStore } from '../../../../core/notifications/notification-store';
import { ErrorMessage } from '../../../../shared/ui/error-message/error-message';
import { LoadingSpinner } from '../../../../shared/ui/loading-spinner/loading-spinner';
import { NotificationItem } from '../../components/notification-item/notification-item';

/** CONTAINER: the inbox. Reads and updates the global NotificationStore. */
@Component({
  selector: 'app-notifications-page',
  imports: [NotificationItem, LoadingSpinner, ErrorMessage],
  templateUrl: './notifications-page.html',
  styleUrl: './notifications-page.scss',
})
export class NotificationsPage {
  protected readonly store = inject(NotificationStore);

  constructor() {
    // Refresh on every visit so the inbox is always up to date.
    this.store.load();
  }
}
