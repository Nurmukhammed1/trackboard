import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';

import { DEFAULT_USER_SETTINGS } from '../../shared/models/user.model';
import { AuthApi, Registration, Session } from './auth-api';
import { AuthStore } from './auth-store';

const session: Session = {
  token: 'mock-token-u2',
  user: {
    id: 'u2',
    name: 'New User',
    email: 'new@trackboard.dev',
    role: 'Team Member',
    settings: DEFAULT_USER_SETTINGS,
  },
};

describe('AuthStore', () => {
  let store: AuthStore;
  let api: {
    login: (email: string, password: string) => Observable<Session>;
    register: (data: Registration) => Observable<Session>;
  };
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    api = { login: () => of(session), register: () => of(session) };

    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthApi, useValue: api }],
    });
    store = TestBed.inject(AuthStore);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  it('register signs the new user in and opens the dashboard', () => {
    store.register({ name: 'New User', email: 'new@trackboard.dev', password: 'secret12' });

    expect(store.isAuthenticated()).toBe(true);
    expect(store.user()?.name).toBe('New User');
    expect(store.status()).toBe('success');
    expect(localStorage.getItem('trackboard.session')).toContain('mock-token-u2');
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });

  it('register shows the message when the email is already taken', () => {
    api.register = () => throwError(() => new Error('An account with this email already exists.'));

    store.register({ name: 'Demo', email: 'demo@trackboard.dev', password: 'secret12' });

    expect(store.isAuthenticated()).toBe(false);
    expect(store.status()).toBe('error');
    expect(store.error()).toBe('An account with this email already exists.');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('login reports a server problem when the API is unreachable', () => {
    api.login = () => throwError(() => new HttpErrorResponse({ status: 0 }));

    store.login('demo@trackboard.dev', 'demo1234');

    expect(store.status()).toBe('error');
    expect(store.error()).toBe('Could not reach the server.');
  });

  it('clearError resets a failed attempt', () => {
    api.login = () => throwError(() => new Error('Invalid email or password.'));
    store.login('demo@trackboard.dev', 'wrong');

    store.clearError();

    expect(store.status()).toBe('idle');
    expect(store.error()).toBeNull();
  });

  it('logout removes the session and opens the login page', () => {
    store.login('new@trackboard.dev', 'secret12');

    store.logout();

    expect(store.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('trackboard.session')).toBeNull();
    expect(navigate).toHaveBeenLastCalledWith('/auth/login');
  });
});
