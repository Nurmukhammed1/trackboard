import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';

import { TASK_STATUS_META, Task, TaskList, isOverdue } from '../../../../shared/models/task.model';

/** PRESENTATIONAL: open tasks with the nearest due dates. */
@Component({
  selector: 'app-upcoming-tasks',
  imports: [DatePipe],
  template: `
    @if (tasks().length === 0) {
      <p class="muted">No upcoming deadlines.</p>
    } @else {
      <ul class="upcoming">
        @for (task of tasks(); track task.id) {
          <li>
            <span class="status" [style.background]="statusColor(task)"></span>
            <span class="title">{{ task.title }}</span>
            <span class="list">{{ listsById().get(task.listId)?.name }}</span>
            <span class="due" [class.overdue]="overdue(task)">{{
              task.dueDate | date: 'MMM d'
            }}</span>
          </li>
        }
      </ul>
    }
  `,
  styles: `
    .upcoming {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    li {
      display: grid;
      grid-template-columns: 10px 1fr 90px 60px;
      align-items: center;
      gap: 12px;
      height: 36px;
      border-bottom: 1px solid var(--color-border);
    }
    li:last-child {
      border-bottom: none;
    }
    .status {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }
    .title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .list {
      color: var(--color-muted);
    }
    .due {
      text-align: right;
      color: var(--color-muted);
    }
    .overdue {
      color: var(--color-danger);
      font-weight: 600;
    }
  `,
})
export class UpcomingTasks {
  readonly tasks = input.required<Task[]>();
  readonly lists = input.required<TaskList[]>();

  protected readonly listsById = computed(() => new Map(this.lists().map((l) => [l.id, l])));

  protected statusColor(task: Task): string {
    return TASK_STATUS_META[task.status].color;
  }

  protected overdue(task: Task): boolean {
    return isOverdue(task);
  }
}
