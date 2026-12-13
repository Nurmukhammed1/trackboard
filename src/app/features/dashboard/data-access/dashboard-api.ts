import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin } from 'rxjs';

import { API_BASE_URL } from '../../../core/config/api.config';
import { Task, TaskList } from '../../../shared/models/task.model';

export interface DashboardData {
  tasks: Task[];
  lists: TaskList[];
}

/**
 * DATA ACCESS of the dashboard.
 * The dashboard reads the same REST resources as the tasks feature but has its own API service:
 * features never import each other, so each one can be changed or removed independently.
 */
@Injectable()
export class DashboardApi {
  private readonly http = inject(HttpClient);

  getData(): Observable<DashboardData> {
    return forkJoin({
      tasks: this.http.get<Task[]>(`${API_BASE_URL}/tasks`),
      lists: this.http.get<TaskList[]>(`${API_BASE_URL}/lists`),
    });
  }
}
