import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';

import { AuthStore } from './auth-store';
import { authGuard, guestGuard } from './auth.guards';

describe('auth guards', () => {
  const isAuthenticated = signal(false);
  const route = {} as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthStore, useValue: { isAuthenticated } }],
    });
  });

  const run = (guard: typeof authGuard) => TestBed.runInInjectionContext(() => guard(route, state));

  it('authGuard redirects guests to /auth/login', () => {
    isAuthenticated.set(false);
    expect((run(authGuard) as UrlTree).toString()).toBe('/auth/login');
  });

  it('authGuard lets signed-in users in', () => {
    isAuthenticated.set(true);
    expect(run(authGuard)).toBe(true);
  });

  it('guestGuard sends signed-in users to the dashboard', () => {
    isAuthenticated.set(true);
    expect((run(guestGuard) as UrlTree).toString()).toBe('/dashboard');
  });
});
