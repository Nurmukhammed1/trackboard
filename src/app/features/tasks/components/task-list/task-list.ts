import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';

import { Task, TaskStatus } from '../../data-access/task.model';

export interface TaskStatusChange {
  id: string;
  status: TaskStatus;
}

/**
 * PRESENTATIONAL component: receives tasks via input(),
 * reports user actions via output(). It never changes data itself.
 */
@Component({
  selector: 'app-task-list',
  imports: [DatePipe],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList {
  readonly tasks = input.required<Task[]>();

  readonly statusChange = output<TaskStatusChange>();
  readonly deleteTask = output<string>();

  protected readonly statuses: TaskStatus[] = ['todo', 'in-progress', 'done'];

  protected onStatusChange(id: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as TaskStatus;
    this.statusChange.emit({ id, status });
  }
}
