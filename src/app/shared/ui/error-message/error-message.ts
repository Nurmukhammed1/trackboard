import { Component, input, output } from '@angular/core';

/** Presentational component: shows an error and an optional "Retry" button. */
@Component({
  selector: 'app-error-message',
  template: `
    <div class="error" role="alert">
      <span>{{ message() }}</span>
      @if (retryable()) {
        <button type="button" (click)="retry.emit()">Retry</button>
      }
    </div>
  `,
  styles: `
    .error {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.75rem 1rem;
      border-radius: 8px;
      background: #fee2e2;
      color: #991b1b;
    }
    button {
      border: none;
      border-radius: 6px;
      padding: 0.4rem 0.9rem;
      background: #991b1b;
      color: #fff;
      cursor: pointer;
    }
  `,
})
export class ErrorMessage {
  readonly message = input.required<string>();
  readonly retryable = input(true);
  readonly retry = output<void>();
}
