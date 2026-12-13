import { Injectable, computed, inject, signal } from '@angular/core';

import { AuthStore } from '../../../core/auth/auth-store';
import { LoadStatus } from '../../../shared/models/load-status';
import { UserChanges } from '../../../shared/models/user.model';

interface SettingsState {
  status: LoadStatus; // status of the "save" request
  error: string | null;
}

/**
 * Feature-level state of the settings page: only the saving process.
 * The user data itself is global and lives in AuthStore (core) -
 * after saving, the sidebar shows the new name immediately.
 */
@Injectable()
export class SettingsStore {
  private readonly auth = inject(AuthStore);
  private readonly state = signal<SettingsState>({ status: 'idle', error: null });

  readonly user = this.auth.user;
  readonly status = computed(() => this.state().status);
  readonly error = computed(() => this.state().error);

  save(changes: UserChanges): void {
    this.state.set({ status: 'loading', error: null });

    this.auth.updateUser(changes).subscribe({
      next: () => this.state.set({ status: 'success', error: null }),
      error: () => this.state.set({ status: 'error', error: 'Could not save your settings.' }),
    });
  }

  /** Hides the "Saved" message as soon as the user edits the form again. */
  resetStatus(): void {
    if (this.status() !== 'loading') {
      this.state.set({ status: 'idle', error: null });
    }
  }
}
