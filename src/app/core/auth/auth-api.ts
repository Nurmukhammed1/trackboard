import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, switchMap } from 'rxjs';

import { DEFAULT_USER_SETTINGS, User, UserChanges } from '../../shared/models/user.model';
import { API_BASE_URL } from '../config/api.config';

/** User record as stored by the mock backend (includes the password). */
interface UserRecord extends User {
  password: string;
}

export interface Session {
  user: User;
  token: string;
}

/** Data entered on the registration page. */
export interface Registration {
  name: string;
  email: string;
  password: string;
}

/** Role given to every new account; it can be changed later in Settings. */
const DEFAULT_ROLE = 'Team Member';

/**
 * DATA ACCESS for authentication, registration and the user profile.
 *
 * NOTE: json-server is not a real auth server, so passwords are checked on the client
 * and stored as plain text in db.json. With a real backend `login()` and `register()` would be
 * single requests (`POST /auth/login`, `POST /auth/register`) returning a JWT;
 * nothing else in the app would have to change.
 */
@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/users`;

  login(email: string, password: string): Observable<Session> {
    return this.findByEmail(email).pipe(
      map((records) => {
        const record = records.find((r) => r.password === password);
        if (!record) {
          throw new Error('Invalid email or password.');
        }
        return toSession(record);
      }),
    );
  }

  /** Creates an account if the email is free, and returns a session for it. */
  register(data: Registration): Observable<Session> {
    const email = normalizeEmail(data.email);

    return this.findByEmail(email).pipe(
      switchMap((existing) => {
        if (existing.length > 0) {
          throw new Error('An account with this email already exists.');
        }
        const record: Omit<UserRecord, 'id'> = {
          name: data.name.trim(),
          email,
          password: data.password,
          role: DEFAULT_ROLE,
          settings: DEFAULT_USER_SETTINGS,
        };
        return this.http.post<UserRecord>(this.url, record);
      }),
      map(toSession),
    );
  }

  updateUser(id: string, changes: UserChanges): Observable<User> {
    return this.http.patch<UserRecord>(`${this.url}/${id}`, changes).pipe(map(toUser));
  }

  private findByEmail(email: string): Observable<UserRecord[]> {
    return this.http.get<UserRecord[]>(this.url, { params: { email: normalizeEmail(email) } });
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toSession(record: UserRecord): Session {
  return { user: toUser(record), token: `mock-token-${record.id}` };
}

/** Never keep the password in the app state. */
function toUser({ password: _password, ...user }: UserRecord): User {
  return user;
}
