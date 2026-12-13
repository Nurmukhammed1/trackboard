import { Component, input } from '@angular/core';

/** Shared presentational component: a spinner with a caption (the "loading" state). */
@Component({
  selector: 'app-loading-spinner',
  template: `
    <div class="spinner-wrap" role="status">
      <span class="spinner"></span>
      <span>{{ label() }}</span>
    </div>
  `,
  styles: `
    .spinner-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 24px 0;
      color: var(--color-muted);
    }
    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid var(--color-border-strong);
      border-top-color: var(--color-primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class LoadingSpinner {
  readonly label = input('Loading...');
}
