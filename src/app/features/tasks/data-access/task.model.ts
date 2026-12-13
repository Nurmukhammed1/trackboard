export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

/** A task as stored on the server. */
export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: string; // ISO date string
}

/** What the UI provides when creating a task (the rest is filled in by the store). */
export type NewTask = Pick<Task, 'title' | 'priority'>;
