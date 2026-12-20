import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRequest, LoginResponse } from './admin.models';

const STORAGE_KEY = 'portfolio-admin-session';

interface Session {
  token: string;
  expiresAtUtc: string;
}

/**
 * Keeps the admin's JWT. It lives in sessionStorage (gone when the tab closes), never in localStorage,
 * so a forgotten laptop does not stay logged in forever.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly session = signal<Session | null>(this.restore());

  /** True while a token exists and has not expired. */
  readonly isAuthenticated = computed(() => this.isValid(this.session()));

  get token(): string | null {
    const session = this.session();
    return this.isValid(session) ? session!.token : null;
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/api/admin/login`, request).pipe(
      tap((response) => {
        const session: Session = { token: response.token, expiresAtUtc: response.expiresAtUtc };
        this.session.set(session);
        this.persist(session);
      }),
    );
  }

  logout(): void {
    this.session.set(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // storage unavailable: the in-memory session is already cleared
    }
  }

  private isValid(session: Session | null): boolean {
    return !!session && new Date(session.expiresAtUtc).getTime() > Date.now();
  }

  private persist(session: Session): void {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // storage unavailable: the session just won't survive a page refresh
    }
  }

  private restore(): Session | null {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw) as Session;
      return this.isValid(session) ? session : null;
    } catch {
      return null;
    }
  }
}
