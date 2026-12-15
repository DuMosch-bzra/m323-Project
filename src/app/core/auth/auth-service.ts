import { Service, computed, inject, signal } from '@angular/core';
import { Observable, map, switchMap, tap } from 'rxjs';

import { AuthenticationResource } from '../resources/authentication-resource';
import { LoginInfo } from '../resources/dto/login-info';
import { RegistrationInfo } from '../resources/dto/registration-info';
import { SESSION_STORAGE_KEY, Session, parseSession, toSession } from './session';

/**
 * Owns the authentication state of the app. The session is held in a signal
 * (single source of truth for the UI) and mirrored into the Local Storage.
 */
@Service()
export class AuthService {
  private readonly authResource = inject(AuthenticationResource);

  private readonly sessionState = signal<Session | null>(
    parseSession(localStorage.getItem(SESSION_STORAGE_KEY)),
  );

  readonly session = this.sessionState.asReadonly();
  readonly isLoggedIn = computed(() => this.sessionState() !== null);
  readonly token = computed(() => this.sessionState()?.token ?? null);
  readonly displayName = computed(() => {
    const session = this.sessionState();
    return session ? `${session.firstname} ${session.lastname}` : '';
  });

  /** Logs in against the backend (R1.2). Emits `null` for invalid credentials. */
  login(info: LoginInfo): Observable<Session | null> {
    return this.authResource.login(info).pipe(
      map((credential) => (credential ? toSession(credential) : null)),
      tap((session) => session && this.store(session)),
    );
  }

  /** Registers a new user and logs them in directly, so they land on the dashboard (R1.8). */
  register(info: RegistrationInfo): Observable<Session | null> {
    return this.authResource
      .register(info)
      .pipe(switchMap(() => this.login({ login: info.login, password: info.password })));
  }

  /** Removes the client-side JWT token from the Local Storage (R1.9). */
  logout(): void {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    this.sessionState.set(null);
  }

  private store(session: Session): void {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    this.sessionState.set(session);
  }
}
