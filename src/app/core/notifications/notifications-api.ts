import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { AppNotification } from '../../shared/models/notification.model';
import { API_BASE_URL } from '../config/api.config';

/** DATA ACCESS for notifications. */
@Injectable({ providedIn: 'root' })
export class NotificationsApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/notifications`;

  getForUser(userId: string): Observable<AppNotification[]> {
    return this.http.get<AppNotification[]>(this.url, {
      params: { userId, _sort: '-createdAt' },
    });
  }

  create(notification: Omit<AppNotification, 'id'>): Observable<AppNotification> {
    return this.http.post<AppNotification>(this.url, notification);
  }

  markAsRead(id: string): Observable<AppNotification> {
    return this.http.patch<AppNotification>(`${this.url}/${id}`, { read: true });
  }
}
