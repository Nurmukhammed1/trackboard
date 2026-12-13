import { Component, inject } from '@angular/core';

import { SettingsForm } from '../../components/settings-form/settings-form';
import { SettingsStore } from '../../data-access/settings-store';

/** CONTAINER: connects SettingsStore with the presentational SettingsForm. */
@Component({
  selector: 'app-settings-page',
  imports: [SettingsForm],
  template: `
    <header class="page-header">
      <h1>Settings</h1>
    </header>

    <div class="page-body">
      @if (store.user(); as user) {
        <app-settings-form
          [user]="user"
          [saving]="store.status() === 'loading'"
          (save)="store.save($event)"
          (edited)="store.resetStatus()"
        >
          @switch (store.status()) {
            @case ('success') {
              <span class="saved">Changes saved</span>
            }
            @case ('error') {
              <span class="field-error">{{ store.error() }}</span>
            }
          }
        </app-settings-form>
      }
    </div>
  `,
  styles: `
    .page-body {
      max-width: 720px;
    }
    .saved {
      color: var(--color-success);
    }
  `,
})
export class SettingsPage {
  protected readonly store = inject(SettingsStore);
}
