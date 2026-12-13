import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { User, UserChanges } from '../../shared/models/user.model';
import { API_BASE_URL } from '../config/api.config';

/** User record as stored by the mock backend (includes the password). */
interface UserRecord extends User {
  password: string;
}

export interface Session {
  user: User;
  token: string;
}

/**
 * DATA ACCESS for authentication and the user profile.
 *
 * NOTE: json-server is not a real auth server, so the password is checked on the client.
 * With a real backend `login()` would be a single `POST /auth/login` returning a JWT;
 * nothing else in the app would have to change.
 */
@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/users`;

  login(email: string, password: string): Observable<Session> {
    return this.http.get<UserRecord[]>(this.url, { params: { email } }).pipe(
      map((records) => {
        const record = records.find((r) => r.password === password);
        if (!record) {
          throw new Error('Invalid email or password.');
        }
        return { user: toUser(record), token: `mock-token-${record.id}` };
      }),
    );
  }

  updateUser(id: string, changes: UserChanges): Observable<User> {
    return this.http.patch<UserRecord>(`${this.url}/${id}`, changes).pipe(map(toUser));
  }
}

/** Never keep the password in the app state. */
function toUser({ password: _password, ...user }: UserRecord): User {
  return user;
}
