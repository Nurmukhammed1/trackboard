import { Component, computed, input, output, signal } from '@angular/core';

import {
  NewTask,
  TASK_STATUS_META,
  Task,
  TaskList,
  TaskStatus,
} from '../../../../shared/models/task.model';
import { Icon } from '../../../../shared/ui/icon/icon';
import { TaskCreateRow } from '../task-create-row/task-create-row';
import { TaskRow } from '../task-row/task-row';

/**
 * PRESENTATIONAL: one status group ("TO DO", "IN PROGRESS", "COMPLETE") with its tasks.
 * Its only own state is UI state (collapsed or not); all data comes from inputs.
 */
@Component({
  selector: 'app-task-group',
  imports: [Icon, TaskRow, TaskCreateRow],
  templateUrl: './task-group.html',
  styleUrl: './task-group.scss',
})
export class TaskGroup {
  readonly status = input.required<TaskStatus>();
  readonly tasks = input.required<Task[]>();
  readonly lists = input.required<TaskList[]>();
  /** Current list; null = "Everything" view (then the List column is shown). */
  readonly listId = input<string | null>(null);

  readonly create = output<NewTask>();
  readonly statusClick = output<Task>();
  readonly remove = output<Task>();

  protected readonly collapsed = signal(false);
  protected readonly meta = computed(() => TASK_STATUS_META[this.status()]);
  protected readonly showList = computed(() => this.listId() === null);
  protected readonly listsById = computed(() => new Map(this.lists().map((l) => [l.id, l])));
}
