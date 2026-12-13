import { Routes } from '@angular/router';

import { TasksApi } from './data-access/tasks-api';
import { TasksStore } from './data-access/tasks-store';
import { TasksPage } from './pages/tasks-page/tasks-page';

export const TASKS_ROUTES: Routes = [
  {
    path: '',
    // Hierarchical DI: these services are created in the injector of this route,
    // so they exist only inside the tasks feature and are shared by all its pages.
    // Other features cannot inject them - that keeps features independent.
    providers: [TasksApi, TasksStore],
    children: [
      { path: '', component: TasksPage }, // /tasks          -> "Everything"
      { path: ':listId', component: TasksPage }, // /tasks/backend -> one list
    ],
  },
];
