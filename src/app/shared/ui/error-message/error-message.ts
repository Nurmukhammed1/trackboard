import { Component, input, output } from '@angular/core';

/** Shared presentational component: shows an error (the "error" state) with an optional Retry button. */
@Component({
  selector: 'app-error-message',
  template: `
    <div class="error" role="alert">
      <span>{{ message() }}</span>
      @if (retryable()) {
        <button type="button" class="btn" (click)="retry.emit()">Retry</button>
      }
    </div>
  `,
  styles: `
    .error {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 10px 14px;
      border: 1px solid #f3c4c6;
      border-radius: var(--radius);
      background: var(--color-danger-soft);
      color: var(--color-danger);
    }
  `,
})
export class ErrorMessage {
  readonly message = input.required<string>();
  readonly retryable = input(true);
  readonly retry = output<void>();
}
