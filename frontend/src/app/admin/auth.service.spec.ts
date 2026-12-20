import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

const future = () => new Date(Date.now() + 60 * 60 * 1000).toISOString();
const past = () => new Date(Date.now() - 60 * 1000).toISOString();

describe('AuthService', () => {
  const setup = () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    return { auth: TestBed.inject(AuthService), http: TestBed.inject(HttpTestingController) };
  };

  beforeEach(() => sessionStorage.clear());

  it('starts signed out', () => {
    const { auth } = setup();
    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.token).toBeNull();
  });

  it('login stores the token and signs in', () => {
    const { auth, http } = setup();

    auth.login({ username: 'admin', password: 'pw' }).subscribe();
    const call = http.expectOne(`${environment.apiUrl}/api/admin/login`);
    expect(call.request.method).toBe('POST');
    expect(call.request.body).toEqual({ username: 'admin', password: 'pw' });
    call.flush({ token: 'abc', expiresAtUtc: future() });

    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.token).toBe('abc');
    expect(sessionStorage.getItem('portfolio-admin-session')).toContain('abc');
  });

  it('a failed login leaves the user signed out', () => {
    const { auth, http } = setup();

    auth.login({ username: 'x', password: 'y' }).subscribe({ error: () => undefined });
    http.expectOne(`${environment.apiUrl}/api/admin/login`).flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.isAuthenticated()).toBe(false);
  });

  it('logout clears the session', () => {
    sessionStorage.setItem('portfolio-admin-session', JSON.stringify({ token: 't', expiresAtUtc: future() }));
    const { auth } = setup();
    expect(auth.isAuthenticated()).toBe(true);

    auth.logout();

    expect(auth.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem('portfolio-admin-session')).toBeNull();
  });

  it('ignores an expired stored session', () => {
    sessionStorage.setItem('portfolio-admin-session', JSON.stringify({ token: 't', expiresAtUtc: past() }));
    const { auth } = setup();
    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.token).toBeNull();
  });
});
