import { Routes } from '@angular/router';

import { TasksApi } from './data-access/tasks-api';
import { TasksStore } from './data-access/tasks-store';
import { TaskListPage } from './pages/task-list-page/task-list-page';

export const TASKS_ROUTES: Routes = [
  {
    path: '',
    // Hierarchical DI: these services exist only inside the tasks feature.
    // Other features cannot inject them — that keeps features independent.
    providers: [TasksApi, TasksStore],
    component: TaskListPage,
  },
];
