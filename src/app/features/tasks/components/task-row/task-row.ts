import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';

import {
  TASK_PRIORITY_META,
  TASK_STATUS_META,
  Task,
  TaskList,
  isOverdue,
} from '../../../../shared/models/task.model';
import { Icon } from '../../../../shared/ui/icon/icon';

/** PRESENTATIONAL: one task row. Shows data and reports clicks; never changes data itself. */
@Component({
  selector: 'app-task-row',
  imports: [DatePipe, Icon],
  templateUrl: './task-row.html',
  styleUrl: './task-row.scss',
})
export class TaskRow {
  readonly task = input.required<Task>();
  readonly list = input<TaskList>();
  readonly showList = input(false);

  /** User clicked the status circle (the parent decides what the next status is). */
  readonly statusClick = output<Task>();
  readonly remove = output<Task>();

  protected readonly statusMeta = computed(() => TASK_STATUS_META[this.task().status]);
  protected readonly priorityMeta = computed(() => TASK_PRIORITY_META[this.task().priority]);
  protected readonly overdue = computed(() => isOverdue(this.task()));
}
