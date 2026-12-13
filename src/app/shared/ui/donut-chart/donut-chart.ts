import { Component, computed, input } from '@angular/core';

export interface ChartItem {
  label: string;
  value: number;
  color: string;
}

interface DonutSegment extends ChartItem {
  dashArray: string;
  dashOffset: number;
}

const RADIUS = 60;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Shared data-visualization component: a donut chart drawn with SVG.
 * Each segment is a circle whose visible stroke length is proportional to its value.
 */
@Component({
  selector: 'app-donut-chart',
  template: `
    <div class="donut">
      <svg
        viewBox="0 0 160 160"
        width="160"
        height="160"
        role="img"
        [attr.aria-label]="centerLabel()"
      >
        <circle
          cx="80"
          cy="80"
          [attr.r]="radius"
          fill="none"
          stroke="var(--color-hover)"
          stroke-width="18"
        />
        @for (segment of segments(); track segment.label) {
          <circle
            cx="80"
            cy="80"
            [attr.r]="radius"
            fill="none"
            [attr.stroke]="segment.color"
            stroke-width="18"
            [attr.stroke-dasharray]="segment.dashArray"
            [attr.stroke-dashoffset]="segment.dashOffset"
            transform="rotate(-90 80 80)"
          />
        }
        <text x="80" y="78" text-anchor="middle" class="total">{{ total() }}</text>
        <text x="80" y="98" text-anchor="middle" class="caption">{{ centerLabel() }}</text>
      </svg>

      <ul class="legend">
        @for (item of items(); track item.label) {
          <li>
            <span class="dot" [style.background]="item.color"></span>
            <span class="label">{{ item.label }}</span>
            <span class="value">{{ item.value }}</span>
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    .donut {
      display: flex;
      align-items: center;
      gap: 32px;
    }
    .total {
      font-size: 26px;
      font-weight: 600;
      fill: var(--color-text);
    }
    .caption {
      font-size: 11px;
      fill: var(--color-muted);
    }
    .legend {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 140px;
    }
    li {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .dot {
      width: 10px;
      height: 10px;
      border-radius: 2px;
    }
    .label {
      flex: 1;
      color: var(--color-muted);
    }
    .value {
      font-weight: 600;
    }
  `,
})
export class DonutChart {
  readonly items = input.required<ChartItem[]>();
  readonly centerLabel = input('total');

  protected readonly radius = RADIUS;
  protected readonly total = computed(() =>
    this.items().reduce((sum, item) => sum + item.value, 0),
  );

  protected readonly segments = computed<DonutSegment[]>(() => {
    const total = this.total();
    if (total === 0) {
      return [];
    }
    let offset = 0;
    return this.items().map((item) => {
      const length = (item.value / total) * CIRCUMFERENCE;
      const segment = {
        ...item,
        dashArray: `${length} ${CIRCUMFERENCE - length}`,
        dashOffset: -offset,
      };
      offset += length;
      return segment;
    });
  });
}
