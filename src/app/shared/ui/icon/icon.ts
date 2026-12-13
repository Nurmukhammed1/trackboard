import { Component, computed, input } from '@angular/core';

/** SVG path data for every icon used in the app (24x24 grid, stroked). */
const ICONS = {
  dashboard: 'M3 3h7v9H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 16h7v5H3z',
  tasks: 'M9 6h12 M9 12h12 M9 18h12 M4 6l1 1 2-2 M4 12l1 1 2-2 M4 18l1 1 2-2',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a2 2 0 0 0 3.4 0',
  settings: 'M4 21v-7 M4 10V3 M12 21v-9 M12 8V3 M20 21v-5 M20 12V3 M1 14h6 M9 8h6 M17 16h6',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
  plus: 'M12 5v14 M5 12h14',
  trash: 'M3 6h18 M8 6V4h8v2 M19 6l-1 14H6L5 6',
  flag: 'M5 21V4 M5 4h12l-2 4 2 4H5',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-right': 'M9 6l6 6-6 6',
  check: 'M20 6L9 17l-5-5',
  calendar: 'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4',
  list: 'M4 6h16 M4 12h16 M4 18h10',
} as const;

export type IconName = keyof typeof ICONS;

/**
 * Shared presentational component: renders an icon by name.
 * Usage: <app-icon name="bell" [size]="16" />
 */
@Component({
  selector: 'app-icon',
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path [attr.d]="path()" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
    }
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(16);

  protected readonly path = computed(() => ICONS[this.name()]);
}
