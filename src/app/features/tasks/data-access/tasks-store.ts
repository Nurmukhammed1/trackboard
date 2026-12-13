import { Injectable, computed, inject, signal } from '@angular/core';

import { LoadStatus } from '../../../shared/models/load-status';
import { NewTask, Task, TaskStatus } from './task.model';
import { TasksApi } from './tasks-api';

interface TasksState {
  tasks: Task[];
  status: LoadStatus;
  error: string | null;
}

const initialState: TasksState = {
  tasks: [],
  status: 'idle',
  error: null,
};

/**
 * BUSINESS LOGIC + STATE of the tasks feature.
 *
 * - The state is a single private signal: nobody outside can change it directly.
 * - Components read it through read-only `computed` signals.
 * - Components change it only through methods (load, add, ...),
 *   so every state change is explicit and predictable.
 */
@Injectable()
export class TasksStore {
  private readonly api = inject(TasksApi);
  private readonly state = signal<TasksState>(initialState);

  // --- Selectors (read-only) ---
  readonly tasks = computed(() => this.state().tasks);
  readonly status = computed(() => this.state().status);
  readonly error = computed(() => this.state().error);
  readonly doneCount = computed(() => this.tasks().filter((t) => t.status === 'done').length);

  // --- Actions (the only way to change state) ---
  load(): void {
    this.patch({ status: 'loading', error: null });

    this.api.getAll().subscribe({
      next: (tasks) => this.patch({ tasks, status: 'success' }),
      error: () => this.patch({ status: 'error', error: 'Could not load tasks. Is the API running?' }),
    });
  }

  add(newTask: NewTask): void {
    const task: Omit<Task, 'id'> = {
      ...newTask,
      status: 'todo',
      createdAt: new Date().toISOString(),
    };

    this.api.create(task).subscribe({
      next: (created) => this.patch({ tasks: [...this.tasks(), created], error: null }),
      error: () => this.patch({ error: 'Could not create the task.' }),
    });
  }

  changeStatus(id: string, status: TaskStatus): void {
    this.api.update(id, { status }).subscribe({
      next: (updated) =>
        this.patch({
          tasks: this.tasks().map((t) => (t.id === id ? updated : t)),
          error: null,
        }),
      error: () => this.patch({ error: 'Could not update the task.' }),
    });
  }

  remove(id: string): void {
    this.api.delete(id).subscribe({
      next: () => this.patch({ tasks: this.tasks().filter((t) => t.id !== id), error: null }),
      error: () => this.patch({ error: 'Could not delete the task.' }),
    });
  }

  /** Immutable update: always creates a new state object. */
  private patch(changes: Partial<TasksState>): void {
    this.state.update((current) => ({ ...current, ...changes }));
  }
}
