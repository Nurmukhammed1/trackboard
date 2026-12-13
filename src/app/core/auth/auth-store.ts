import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { LoadStatus } from '../../shared/models/load-status';
import { User, UserChanges } from '../../shared/models/user.model';
import { AuthApi, Session } from './auth-api';

const STORAGE_KEY = 'trackboard.session';

interface AuthState {
  session: Session | null;
  status: LoadStatus; // status of the login request
  error: string | null;
}

/**
 * GLOBAL STATE: the current user session.
 *
 * `providedIn: 'root'` creates exactly one instance for the whole app (a singleton),
 * so the sidebar, guards, interceptors and features all see the same user.
 */
@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly api = inject(AuthApi);
  private readonly router = inject(Router);

  private readonly state = signal<AuthState>({
    session: readSession(),
    status: 'idle',
    error: null,
  });

  // --- Selectors ---
  readonly user = computed(() => this.state().session?.user ?? null);
  readonly token = computed(() => this.state().session?.token ?? null);
  readonly isAuthenticated = computed(() => this.state().session !== null);
  readonly status = computed(() => this.state().status);
  readonly error = computed(() => this.state().error);

  // --- Actions ---
  login(email: string, password: string): void {
    this.patch({ status: 'loading', error: null });

    this.api.login(email, password).subscribe({
      next: (session) => {
        writeSession(session);
        this.patch({ session, status: 'success' });
        this.router.navigateByUrl('/dashboard');
      },
      error: (err: unknown) =>
        this.patch({
          status: 'error',
          error: err instanceof Error ? err.message : 'Could not reach the server.',
        }),
    });
  }

  logout(): void {
    writeSession(null);
    this.state.set({ session: null, status: 'idle', error: null });
    this.router.navigateByUrl('/login');
  }

  /**
   * Saves profile/settings changes and updates the session.
   * Returns an Observable so the caller (settings feature) can track its own saving state.
   */
  updateUser(changes: UserChanges): Observable<User> {
    const session = this.state().session;
    if (!session) {
      throw new Error('Not authenticated');
    }
    return this.api.updateUser(session.user.id, changes).pipe(
      tap((user) => {
        const updated = { ...session, user };
        writeSession(updated);
        this.patch({ session: updated });
      }),
    );
  }

  private patch(changes: Partial<AuthState>): void {
    this.state.update((current) => ({ ...current, ...changes }));
  }
}

// --- Session persistence (survives page reload) ---

function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function writeSession(session: Session | null): void {
  if (session) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}
