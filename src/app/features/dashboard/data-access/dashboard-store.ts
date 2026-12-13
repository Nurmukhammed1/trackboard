import { Injectable, computed, inject, signal } from '@angular/core';

import { LoadStatus } from '../../../shared/models/load-status';
import { Task, TaskList, todayIso } from '../../../shared/models/task.model';
import { DashboardApi } from './dashboard-api';
import { byPriority, byStatus, progressByList, summarize, upcoming } from './dashboard-stats';

interface DashboardState {
  tasks: Task[];
  lists: TaskList[];
  status: LoadStatus;
  error: string | null;
}

/** STATE of the dashboard. All statistics are derived (`computed`) from the raw data. */
@Injectable()
export class DashboardStore {
  private readonly api = inject(DashboardApi);
  private readonly state = signal<DashboardState>({
    tasks: [],
    lists: [],
    status: 'idle',
    error: null,
  });

  readonly status = computed(() => this.state().status);
  readonly error = computed(() => this.state().error);
  readonly lists = computed(() => this.state().lists);

  readonly summary = computed(() => summarize(this.state().tasks, todayIso()));
  readonly statusChart = computed(() => byStatus(this.state().tasks));
  readonly priorityChart = computed(() => byPriority(this.state().tasks));
  readonly listProgress = computed(() => progressByList(this.state().tasks, this.lists()));
  readonly upcomingTasks = computed(() => upcoming(this.state().tasks, 6));

  load(): void {
    this.state.update((s) => ({ ...s, status: 'loading', error: null }));

    this.api.getData().subscribe({
      next: ({ tasks, lists }) => this.state.set({ tasks, lists, status: 'success', error: null }),
      error: () =>
        this.state.update((s) => ({
          ...s,
          status: 'error',
          error: 'Could not load dashboard data. Is the API running?',
        })),
    });
  }
}
