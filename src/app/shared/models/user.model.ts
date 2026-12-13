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
