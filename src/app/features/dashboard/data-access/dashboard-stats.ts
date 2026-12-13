import {
  TASK_PRIORITIES,
  TASK_PRIORITY_META,
  TASK_STATUSES,
  TASK_STATUS_META,
  Task,
  TaskList,
  isOverdue,
} from '../../../shared/models/task.model';
import { BarItem } from '../../../shared/ui/bar-chart/bar-chart';
import { ChartItem } from '../../../shared/ui/donut-chart/donut-chart';

/**
 * BUSINESS LOGIC of the dashboard: pure functions (input -> output, no side effects).
 * They are easy to unit test and do not depend on Angular at all.
 */

export interface TaskSummary {
  total: number;
  completed: number;
  inProgress: number;
  overdue: number;
  completionRate: number; // 0..100
}

export function summarize(tasks: Task[], today: string): TaskSummary {
  const completed = tasks.filter((t) => t.status === 'done').length;
  return {
    total: tasks.length,
    completed,
    inProgress: tasks.filter((t) => t.status === 'in-progress').length,
    overdue: tasks.filter((t) => isOverdue(t, today)).length,
    completionRate: tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100),
  };
}

export function byStatus(tasks: Task[]): ChartItem[] {
  return TASK_STATUSES.map((status) => ({
    label: TASK_STATUS_META[status].label,
    color: TASK_STATUS_META[status].color,
    value: tasks.filter((t) => t.status === status).length,
  }));
}

export function byPriority(tasks: Task[]): BarItem[] {
  return TASK_PRIORITIES.map((priority) => ({
    label: TASK_PRIORITY_META[priority].label,
    color: TASK_PRIORITY_META[priority].color,
    value: tasks.filter((t) => t.priority === priority && t.status !== 'done').length,
  }));
}

/** Completed tasks out of all tasks, for every list. */
export function progressByList(tasks: Task[], lists: TaskList[]): BarItem[] {
  return lists.map((list) => {
    const listTasks = tasks.filter((t) => t.listId === list.id);
    return {
      label: list.name,
      color: list.color,
      value: listTasks.filter((t) => t.status === 'done').length,
      total: listTasks.length,
    };
  });
}

/** Open tasks with a due date, the closest deadlines first. */
export function upcoming(tasks: Task[], limit: number): Task[] {
  return tasks
    .filter((t) => t.status !== 'done' && t.dueDate !== null)
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
    .slice(0, limit);
}
