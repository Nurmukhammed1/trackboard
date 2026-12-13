import { Component, input } from '@angular/core';

/** Presentational component: a spinner with an optional caption. */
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
      gap: 0.75rem;
      padding: 2rem 0;
      color: #475569;
    }
    .spinner {
      width: 22px;
      height: 22px;
      border: 3px solid #cbd5e1;
      border-top-color: #3b82f6;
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
