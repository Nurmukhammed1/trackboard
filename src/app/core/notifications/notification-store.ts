import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { forkJoin } from 'rxjs';

import { LoadStatus } from '../../shared/models/load-status';
import { AppNotification, NotificationType } from '../../shared/models/notification.model';
import { AuthStore } from '../auth/auth-store';
import { NotificationsApi } from './notifications-api';

interface NotificationState {
  items: AppNotification[];
  status: LoadStatus;
  error: string | null;
}

const initialState: NotificationState = { items: [], status: 'idle', error: null };

/**
 * GLOBAL STATE: the notification center.
 *
 * This is the bridge between independent parts of the app:
 *  - the tasks feature calls `notify()` when something happens;
 *  - the sidebar (core layout) shows `unreadCount()`;
 *  - the notifications feature shows the list.
 * None of them know about each other, they only share this service.
 */
@Injectable({ providedIn: 'root' })
export class NotificationStore {
  private readonly api = inject(NotificationsApi);
  private readonly auth = inject(AuthStore);
  private readonly state = signal<NotificationState>(initialState);

  // --- Selectors ---
  readonly items = computed(() => this.state().items);
  readonly status = computed(() => this.state().status);
  readonly error = computed(() => this.state().error);
  readonly unreadCount = computed(() => this.items().filter((n) => !n.read).length);

  constructor() {
    // Reacts to login/logout: loads notifications of the new user or clears the old ones.
    effect(() => {
      const user = this.auth.user();
      untracked(() => (user ? this.load() : this.state.set(initialState)));
    });
  }

  // --- Actions ---
  load(): void {
    const user = this.auth.user();
    if (!user) {
      return;
    }
    this.patch({ status: 'loading', error: null });

    this.api.getForUser(user.id).subscribe({
      next: (items) => this.patch({ items, status: 'success' }),
      error: () => this.patch({ status: 'error', error: 'Could not load notifications.' }),
    });
  }

  /** Creates a notification, unless the user turned this type off in settings. */
  notify(type: NotificationType, message: string): void {
    const user = this.auth.user();
    if (!user || !user.settings.notifications[type]) {
      return;
    }
    const notification: Omit<AppNotification, 'id'> = {
      userId: user.id,
      type,
      message,
      read: false,
      createdAt: new Date().toISOString(),
    };

    this.api.create(notification).subscribe({
      next: (created) => this.patch({ items: [created, ...this.items()] }),
      // A failed notification must not break the action that triggered it.
      error: () => this.patch({ error: 'Could not save a notification.' }),
    });
  }

  markAsRead(id: string): void {
    this.api.markAsRead(id).subscribe({
      next: (updated) => this.replace([updated]),
      error: () => this.patch({ error: 'Could not update the notification.' }),
    });
  }

  markAllAsRead(): void {
    const unread = this.items().filter((n) => !n.read);
    if (unread.length === 0) {
      return;
    }
    forkJoin(unread.map((n) => this.api.markAsRead(n.id))).subscribe({
      next: (updated) => this.replace(updated),
      error: () => this.patch({ error: 'Could not update notifications.' }),
    });
  }

  private replace(updated: AppNotification[]): void {
    const byId = new Map(updated.map((n) => [n.id, n]));
    this.patch({ items: this.items().map((n) => byId.get(n.id) ?? n), error: null });
  }

  private patch(changes: Partial<NotificationState>): void {
    this.state.update((current) => ({ ...current, ...changes }));
  }
}
