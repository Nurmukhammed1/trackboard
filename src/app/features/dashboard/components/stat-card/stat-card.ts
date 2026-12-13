import { Component, input } from '@angular/core';

/** PRESENTATIONAL: one key number on the dashboard. */
@Component({
  selector: 'app-stat-card',
  template: `
    <div class="card stat" [class.danger]="tone() === 'danger'">
      <span class="label">{{ label() }}</span>
      <span class="value">{{ value() }}</span>
      @if (hint()) {
        <span class="hint">{{ hint() }}</span>
      }
    </div>
  `,
  styles: `
    .stat {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 16px 18px;
    }
    .label {
      font-size: 12px;
      font-weight: 600;
      color: var(--color-muted);
    }
    .value {
      font-size: 26px;
      font-weight: 600;
    }
    .hint {
      font-size: 12px;
      color: var(--color-subtle);
    }
    .danger .value {
      color: var(--color-danger);
    }
  `,
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly hint = input('');
  readonly tone = input<'default' | 'danger'>('default');
}
