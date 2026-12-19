import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { ContactService } from './contact.service';

describe('ContactService', () => {
  let service: ContactService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ContactService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify()); // fails the test if an unexpected request was made

  it('POSTs the request body to {apiUrl}/api/contact-messages', () => {
    const request = { name: 'A', email: 'a@b.co', subject: 'Hi', message: 'Hello there!' };
    let received: unknown;

    service.send(request).subscribe((r) => (received = r));

    const call = http.expectOne(`${environment.apiUrl}/api/contact-messages`);
    expect(call.request.method).toBe('POST');
    expect(call.request.body).toEqual(request);

    call.flush({ id: '1', createdAtUtc: '2026-01-01T00:00:00Z' });
    expect(received).toEqual({ id: '1', createdAtUtc: '2026-01-01T00:00:00Z' });
  });
});
