export const NOTIFICATION_TYPES = ['task-created', 'task-completed', 'task-deleted'] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  message: string;
  read: boolean;
  createdAt: string; // ISO date-time
}

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  'task-created': 'Task created',
  'task-completed': 'Task completed',
  'task-deleted': 'Task deleted',
};
