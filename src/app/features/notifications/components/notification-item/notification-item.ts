import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';

import {
  AppNotification,
  NOTIFICATION_TYPE_LABELS,
  NotificationType,
} from '../../../../shared/models/notification.model';
import { Icon, IconName } from '../../../../shared/ui/icon/icon';

const TYPE_ICONS: Record<NotificationType, IconName> = {
  'task-created': 'plus',
  'task-completed': 'check',
  'task-deleted': 'trash',
};

/** PRESENTATIONAL: one notification in the inbox. */
@Component({
  selector: 'app-notification-item',
  imports: [DatePipe, Icon],
  template: `
    <div class="item" [class.unread]="!notification().read">
      <span class="icon"><app-icon [name]="icon()" [size]="14" /></span>
      <div class="content">
        <span class="message">{{ notification().message }}</span>
        <span class="meta">
          {{ typeLabel() }} · {{ notification().createdAt | date: 'MMM d, HH:mm' }}
        </span>
      </div>
      @if (!notification().read) {
        <button type="button" class="btn btn-ghost" (click)="markAsRead.emit(notification().id)">
          Mark as read
        </button>
      }
    </div>
  `,
  styles: `
    .item {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 16px;
      border-bottom: 1px solid var(--color-border);
    }
    :host(:last-child) .item {
      border-bottom: none;
    }
    .item.unread {
      background: var(--color-primary-soft);
    }
    .item.unread .message {
      font-weight: 600;
    }
    .icon {
      display: grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--color-hover);
      color: var(--color-muted);
    }
    .content {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 2px;
    }
    .meta {
      font-size: 12px;
      color: var(--color-muted);
    }
  `,
})
export class NotificationItem {
  readonly notification = input.required<AppNotification>();
  readonly markAsRead = output<string>();

  protected readonly icon = computed(() => TYPE_ICONS[this.notification().type]);
  protected readonly typeLabel = computed(() => NOTIFICATION_TYPE_LABELS[this.notification().type]);
}
