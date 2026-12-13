import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { Icon } from '../../../../shared/ui/icon/icon';
import { ListSummary } from '../../data-access/tasks-store';

/** PRESENTATIONAL: panel with "Everything" and every list (Backend, Frontend, ...). */
@Component({
  selector: 'app-list-nav',
  imports: [RouterLink, RouterLinkActive, Icon],
  template: `
    <nav class="list-nav">
      <div class="title">Lists</div>

      <a
        class="item"
        routerLink="/tasks"
        routerLinkActive="active"
        [routerLinkActiveOptions]="{ exact: true }"
      >
        <app-icon name="list" [size]="14" />
        <span class="name">Everything</span>
        <span class="count">{{ totalCount() }}</span>
      </a>

      @for (list of lists(); track list.id) {
        <a class="item" [routerLink]="['/tasks', list.id]" routerLinkActive="active">
          <span class="color" [style.background]="list.color"></span>
          <span class="name">{{ list.name }}</span>
          <span class="count">{{ list.taskCount }}</span>
        </a>
      }
    </nav>
  `,
  styles: `
    .list-nav {
      display: flex;
      flex-direction: column;
      gap: 2px;
      width: 200px;
      height: 100%;
      padding: 16px 8px;
      border-right: 1px solid var(--color-border);
    }
    .title {
      padding: 0 10px 8px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--color-subtle);
    }
    .item {
      display: flex;
      align-items: center;
      gap: 10px;
      height: 30px;
      padding: 0 10px;
      border-radius: var(--radius);
      color: var(--color-text);
      text-decoration: none;
    }
    .item:hover {
      background: var(--color-hover);
    }
    .item.active {
      background: var(--color-primary-soft);
      color: var(--color-primary);
      font-weight: 600;
    }
    .color {
      width: 10px;
      height: 10px;
      border-radius: 3px;
    }
    .name {
      flex: 1;
    }
    .count {
      font-size: 12px;
      color: var(--color-subtle);
    }
  `,
})
export class ListNav {
  readonly lists = input.required<ListSummary[]>();
  readonly totalCount = input.required<number>();
}
