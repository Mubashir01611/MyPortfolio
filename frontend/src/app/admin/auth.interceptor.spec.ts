import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { environment } from '../../environments/environment';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('authInterceptor', () => {
  const auth = { token: 'secret-token' as string | null, logout: vi.fn() };
  const navigate = vi.fn();
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    auth.token = 'secret-token';
    auth.logout.mockReset();
    navigate.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: { navigate } },
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('adds the bearer token to admin API calls', () => {
    http.get(`${environment.apiUrl}/api/admin/messages`).subscribe();
    const call = controller.expectOne(`${environment.apiUrl}/api/admin/messages`);
    expect(call.request.headers.get('Authorization')).toBe('Bearer secret-token');
    call.flush([]);
  });

  it('does not send the token to the login call or to other URLs', () => {
    http.post(`${environment.apiUrl}/api/admin/login`, {}).subscribe();
    expect(controller.expectOne(`${environment.apiUrl}/api/admin/login`).request.headers.has('Authorization')).toBe(false);

    http.get('https://other.example.com/api/admin/messages').subscribe();
    const other = controller.expectOne('https://other.example.com/api/admin/messages');
    expect(other.request.headers.has('Authorization')).toBe(false);
  });

  it('signs out and goes to the login page when the API answers 401', () => {
    http.get(`${environment.apiUrl}/api/admin/messages`).subscribe({ error: () => undefined });
    controller
      .expectOne(`${environment.apiUrl}/api/admin/messages`)
      .flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.logout).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/admin/login']);
  });
});
