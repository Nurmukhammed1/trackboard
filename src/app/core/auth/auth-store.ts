import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { LoadStatus } from '../../shared/models/load-status';
import { User, UserChanges } from '../../shared/models/user.model';
import { AuthApi, Registration, Session } from './auth-api';

const STORAGE_KEY = 'trackboard.session';

interface AuthState {
  session: Session | null;
  status: LoadStatus; // status of the login / registration request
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
    this.startSession(this.api.login(email, password));
  }

  /** Creates an account and signs the new user in right away. */
  register(data: Registration): void {
    this.startSession(this.api.register(data));
  }

  /** Clears the error of a previous attempt (e.g. when switching between login and registration). */
  clearError(): void {
    if (this.status() !== 'loading') {
      this.patch({ status: 'idle', error: null });
    }
  }

  logout(): void {
    writeSession(null);
    this.state.set({ session: null, status: 'idle', error: null });
    this.router.navigateByUrl('/auth/login');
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

  /** Shared flow of login and registration: loading -> session saved + redirect | error. */
  private startSession(request: Observable<Session>): void {
    this.patch({ status: 'loading', error: null });

    request.subscribe({
      next: (session) => {
        writeSession(session);
        this.patch({ session, status: 'success' });
        this.router.navigateByUrl('/dashboard');
      },
      // Errors thrown by AuthApi (wrong password, taken email) are `Error`s with a message for the user;
      // HTTP failures are HttpErrorResponse objects.
      error: (err: unknown) =>
        this.patch({
          status: 'error',
          error: err instanceof Error ? err.message : 'Could not reach the server.',
        }),
    });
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
