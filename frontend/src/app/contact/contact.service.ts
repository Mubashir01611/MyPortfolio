import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ContactMessageResponse, CreateContactMessageRequest } from './contact.models';

/** The only place that knows the contact endpoint's URL. Components just call send(). */
@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);

  // environment.apiUrl is http://localhost:5203 locally and the runasp.net address in production.
  private readonly url = `${environment.apiUrl}/api/contact-messages`;

  send(request: CreateContactMessageRequest): Observable<ContactMessageResponse> {
    return this.http.post<ContactMessageResponse>(this.url, request);
  }
}
