import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { IconName, Icon } from '../../../shared/ui/icon/icon';
import { AuthStore } from '../../auth/auth-store';
import { NotificationStore } from '../../notifications/notification-store';

interface NavItem {
  path: string;
  label: string;
  icon: IconName;
}

/**
 * Main navigation (left sidebar, ClickUp-style).
 * Reads global state only: the user from AuthStore and the unread counter from NotificationStore.
 */
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, Icon],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  protected readonly auth = inject(AuthStore);
  protected readonly notifications = inject(NotificationStore);

  protected readonly navItems: NavItem[] = [
    { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/tasks', label: 'Tasks', icon: 'tasks' },
    { path: '/notifications', label: 'Inbox', icon: 'bell' },
    { path: '/settings', label: 'Settings', icon: 'settings' },
  ];

  /** "Demo User" -> "DU" */
  protected readonly initials = computed(() =>
    (this.auth.user()?.name ?? '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join(''),
  );
}
