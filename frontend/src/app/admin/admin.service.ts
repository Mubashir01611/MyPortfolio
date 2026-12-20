import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AdminMessage } from './admin.models';

/** The admin inbox API. The auth interceptor adds the bearer token to every call here. */
@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/admin/messages`;

  list(): Observable<AdminMessage[]> {
    return this.http.get<AdminMessage[]>(this.base);
  }

  setRead(id: string, isRead: boolean): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}/read`, { isRead });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
