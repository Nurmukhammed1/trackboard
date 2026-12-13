import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../../../core/config/api.config';
import { Task, TaskList } from '../../../shared/models/task.model';

/**
 * DATA ACCESS layer of the tasks feature: only HTTP calls, no state and no rules.
 * Provided in tasks.routes.ts, so it exists only inside this feature.
 */
@Injectable()
export class TasksApi {
  private readonly http = inject(HttpClient);
  private readonly tasksUrl = `${API_BASE_URL}/tasks`;
  private readonly listsUrl = `${API_BASE_URL}/lists`;

  getLists(): Observable<TaskList[]> {
    return this.http.get<TaskList[]>(this.listsUrl);
  }

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.tasksUrl);
  }

  create(task: Omit<Task, 'id'>): Observable<Task> {
    return this.http.post<Task>(this.tasksUrl, task);
  }

  update(id: string, changes: Partial<Task>): Observable<Task> {
    return this.http.patch<Task>(`${this.tasksUrl}/${id}`, changes);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.tasksUrl}/${id}`);
  }
}
