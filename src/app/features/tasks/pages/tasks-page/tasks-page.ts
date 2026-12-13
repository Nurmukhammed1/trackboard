import { Component, effect, inject, input } from '@angular/core';

import { Task, nextStatus } from '../../../../shared/models/task.model';
import { ErrorMessage } from '../../../../shared/ui/error-message/error-message';
import { LoadingSpinner } from '../../../../shared/ui/loading-spinner/loading-spinner';
import { TasksStore } from '../../data-access/tasks-store';
import { ListNav } from '../../components/list-nav/list-nav';
import { TaskGroup } from '../../components/task-group/task-group';

/**
 * CONTAINER ("smart") component of the tasks feature.
 * Connects the store with presentational components; has no business logic of its own.
 */
@Component({
  selector: 'app-tasks-page',
  imports: [ListNav, TaskGroup, LoadingSpinner, ErrorMessage],
  templateUrl: './tasks-page.html',
  styleUrl: './tasks-page.scss',
})
export class TasksPage {
  protected readonly store = inject(TasksStore);

  /** Route parameter `:listId` (bound by withComponentInputBinding). Undefined on /tasks. */
  readonly listId = input<string>();

  constructor() {
    this.store.ensureLoaded();
    // Whenever the URL changes list, tell the store which list is selected.
    effect(() => this.store.selectList(this.listId() ?? null));
  }

  protected advanceStatus(task: Task): void {
    this.store.changeStatus(task, nextStatus(task.status));
  }
}
