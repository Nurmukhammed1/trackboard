import { Injectable, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';

import { NotificationStore } from '../../../core/notifications/notification-store';
import { LoadStatus } from '../../../shared/models/load-status';
import {
  NewTask,
  TASK_PRIORITIES,
  TASK_STATUSES,
  Task,
  TaskList,
  TaskStatus,
} from '../../../shared/models/task.model';
import { TasksApi } from './tasks-api';

interface TasksState {
  tasks: Task[];
  lists: TaskList[];
  selectedListId: string | null; // null = "Everything" (all lists)
  status: LoadStatus;
  error: string | null;
}

const initialState: TasksState = {
  tasks: [],
  lists: [],
  selectedListId: null,
  status: 'idle',
  error: null,
};

export interface TaskGroup {
  status: TaskStatus;
  tasks: Task[];
}

export interface ListSummary extends TaskList {
  taskCount: number;
}

/**
 * BUSINESS LOGIC + STATE of the tasks feature.
 *
 * Rules of the pattern (same in every store of the app):
 *  1. The state is ONE private signal - nobody outside can change it.
 *  2. Components read it through read-only `computed` selectors.
 *  3. Components change it only by calling actions (load, create, ...).
 *  4. Every change creates a new state object (immutable update).
 * So any state change can be traced to one action: updates are predictable.
 */
@Injectable()
export class TasksStore {
  private readonly api = inject(TasksApi);
  private readonly notifications = inject(NotificationStore); // global, from core
  private readonly state = signal<TasksState>(initialState);

  // --- Selectors ---
  readonly tasks = computed(() => this.state().tasks);
  readonly lists = computed(() => this.state().lists);
  readonly status = computed(() => this.state().status);
  readonly error = computed(() => this.state().error);
  readonly selectedListId = computed(() => this.state().selectedListId);

  readonly selectedList = computed(
    () => this.lists().find((list) => list.id === this.selectedListId()) ?? null,
  );

  /** Tasks of the selected list, or all tasks for "Everything". */
  readonly visibleTasks = computed(() => {
    const listId = this.selectedListId();
    return listId ? this.tasks().filter((task) => task.listId === listId) : this.tasks();
  });

  /** Visible tasks grouped by status, like the List view in ClickUp. */
  readonly groups = computed<TaskGroup[]>(() =>
    TASK_STATUSES.map((status) => ({
      status,
      tasks: this.visibleTasks()
        .filter((task) => task.status === status)
        .sort(byPriorityThenDate),
    })),
  );

  /** Lists with their task counts for the lists panel. */
  readonly listSummaries = computed<ListSummary[]>(() =>
    this.lists().map((list) => ({
      ...list,
      taskCount: this.tasks().filter((task) => task.listId === list.id).length,
    })),
  );

  // --- Actions ---
  load(): void {
    this.patch({ status: 'loading', error: null });

    forkJoin({ tasks: this.api.getTasks(), lists: this.api.getLists() }).subscribe({
      next: ({ tasks, lists }) => this.patch({ tasks, lists, status: 'success' }),
      error: () =>
        this.patch({ status: 'error', error: 'Could not load tasks. Is the API running?' }),
    });
  }

  /** Loads data only the first time (or after an error); later visits reuse the state. */
  ensureLoaded(): void {
    if (this.status() === 'idle' || this.status() === 'error') {
      this.load();
    }
  }

  selectList(listId: string | null): void {
    this.patch({ selectedListId: listId });
  }

  create(newTask: NewTask): void {
    const task: Omit<Task, 'id'> = { ...newTask, createdAt: new Date().toISOString() };

    this.api.create(task).subscribe({
      next: (created) => {
        this.patch({ tasks: [...this.tasks(), created], error: null });
        this.notifications.notify(
          'task-created',
          `Task "${created.title}" was created in ${this.listName(created.listId)}`,
        );
      },
      error: () => this.patch({ error: 'Could not create the task.' }),
    });
  }

  changeStatus(task: Task, status: TaskStatus): void {
    this.api.update(task.id, { status }).subscribe({
      next: (updated) => {
        this.patch({
          tasks: this.tasks().map((t) => (t.id === updated.id ? updated : t)),
          error: null,
        });
        if (status === 'done') {
          this.notifications.notify('task-completed', `Task "${task.title}" was completed`);
        }
      },
      error: () => this.patch({ error: 'Could not update the task.' }),
    });
  }

  remove(task: Task): void {
    this.api.delete(task.id).subscribe({
      next: () => {
        this.patch({ tasks: this.tasks().filter((t) => t.id !== task.id), error: null });
        this.notifications.notify(
          'task-deleted',
          `Task "${task.title}" was deleted from ${this.listName(task.listId)}`,
        );
      },
      error: () => this.patch({ error: 'Could not delete the task.' }),
    });
  }

  private listName(listId: string): string {
    return this.lists().find((list) => list.id === listId)?.name ?? 'a list';
  }

  private patch(changes: Partial<TasksState>): void {
    this.state.update((current) => ({ ...current, ...changes }));
  }
}

/** Urgent first; inside one priority the oldest task first. */
function byPriorityThenDate(a: Task, b: Task): number {
  const byPriority = TASK_PRIORITIES.indexOf(a.priority) - TASK_PRIORITIES.indexOf(b.priority);
  return byPriority !== 0 ? byPriority : a.createdAt.localeCompare(b.createdAt);
}
