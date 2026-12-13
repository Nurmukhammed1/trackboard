import { NotificationType } from './notification.model';

/** Which events the user wants to be notified about (user settings). */
export interface UserSettings {
  notifications: Record<NotificationType, boolean>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  settings: UserSettings;
}

/** Fields the user can change on the settings page. */
export type UserChanges = Partial<Pick<User, 'name' | 'email' | 'role' | 'settings'>>;

/** Settings of a newly registered user: all notifications are on. */
export const DEFAULT_USER_SETTINGS: UserSettings = {
  notifications: { 'task-created': true, 'task-completed': true, 'task-deleted': true },
};
