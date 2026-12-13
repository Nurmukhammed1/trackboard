import { Component, computed, input } from '@angular/core';

export interface BarItem {
  label: string;
  value: number;
  color: string;
  /** If set, the bar shows progress "value of total" (e.g. done tasks of all tasks). */
  total?: number;
}

interface BarRow extends BarItem {
  percent: number;
  caption: string;
}

/**
 * Shared data-visualization component: horizontal bar chart.
 * Without `total` bars are scaled to the largest value; with `total` they show progress.
 */
@Component({
  selector: 'app-bar-chart',
  template: `
    <ul class="bars">
      @for (row of rows(); track row.label) {
        <li>
          <span class="label">{{ row.label }}</span>
          <span class="track">
            <span class="fill" [style.width.%]="row.percent" [style.background]="row.color"></span>
          </span>
          <span class="value">{{ row.caption }}</span>
        </li>
      }
    </ul>
  `,
  styles: `
    .bars {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    li {
      display: grid;
      grid-template-columns: 90px 1fr 64px;
      align-items: center;
      gap: 12px;
    }
    .label {
      color: var(--color-muted);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .track {
      height: 8px;
      border-radius: 4px;
      background: var(--color-hover);
      overflow: hidden;
    }
    .fill {
      display: block;
      height: 100%;
      border-radius: 4px;
    }
    .value {
      text-align: right;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class BarChart {
  readonly items = input.required<BarItem[]>();

  protected readonly rows = computed<BarRow[]>(() => {
    const max = Math.max(1, ...this.items().map((item) => item.value));
    return this.items().map((item) => {
      const base = item.total ?? max;
      const percent = base === 0 ? 0 : Math.round((item.value / base) * 100);
      const caption = item.total === undefined ? String(item.value) : `${item.value}/${item.total}`;
      return { ...item, percent, caption };
    });
  });
}
