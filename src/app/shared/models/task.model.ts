/**
 * Domain model of tasks.
 * Lives in `shared` because several independent features (tasks, dashboard)
 * work with the same entities, but none of them may import from another feature.
 */

/** `as const` turns the array into a readonly tuple, so we can derive a union type from it. */
export const TASK_STATUSES = ['todo', 'in-progress', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number]; // 'todo' | 'in-progress' | 'done'

export const TASK_PRIORITIES = ['urgent', 'high', 'normal', 'low'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

/** A list groups tasks by area of work (Backend, Frontend, ...), like a List in ClickUp. */
export interface TaskList {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  listId: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null; // 'YYYY-MM-DD'
  createdAt: string; // ISO date-time
}

/** Data the UI provides to create a task; id and createdAt are added later. */
export type NewTask = Pick<Task, 'title' | 'listId' | 'status' | 'priority' | 'dueDate'>;

/** Display metadata: one place to change labels and colors. */
export const TASK_STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
  todo: { label: 'To do', color: '#87909e' },
  'in-progress': { label: 'In progress', color: '#5f55ee' },
  done: { label: 'Complete', color: '#008844' },
};

export const TASK_PRIORITY_META: Record<TaskPriority, { label: string; color: string }> = {
  urgent: { label: 'Urgent', color: '#d33d44' },
  high: { label: 'High', color: '#e8a317' },
  normal: { label: 'Normal', color: '#4466ff' },
  low: { label: 'Low', color: '#87909e' },
};

/** Status that follows the given one (used by the status button: todo -> in progress -> done -> todo). */
export function nextStatus(status: TaskStatus): TaskStatus {
  const index = TASK_STATUSES.indexOf(status);
  return TASK_STATUSES[(index + 1) % TASK_STATUSES.length];
}

/** Today's date as 'YYYY-MM-DD' in local time. */
export function todayIso(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** A task is overdue when it is not done and its due date is before today. */
export function isOverdue(task: Task, today: string = todayIso()): boolean {
  return task.status !== 'done' && task.dueDate !== null && task.dueDate < today;
}
