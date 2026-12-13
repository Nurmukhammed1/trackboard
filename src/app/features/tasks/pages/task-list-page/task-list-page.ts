import { Component, OnInit, inject } from '@angular/core';

import { ErrorMessage } from '../../../../shared/ui/error-message/error-message';
import { LoadingSpinner } from '../../../../shared/ui/loading-spinner/loading-spinner';
import { TaskForm } from '../../components/task-form/task-form';
import { TaskList } from '../../components/task-list/task-list';
import { TasksStore } from '../../data-access/tasks-store';

/**
 * CONTAINER ("smart") component:
 * connects the store to presentational components.
 * It holds no logic of its own — it only delegates to the store.
 */
@Component({
  selector: 'app-task-list-page',
  imports: [TaskForm, TaskList, LoadingSpinner, ErrorMessage],
  templateUrl: './task-list-page.html',
  styleUrl: './task-list-page.scss',
})
export class TaskListPage implements OnInit {
  protected readonly store = inject(TasksStore);

  ngOnInit(): void {
    this.store.load();
  }
}
