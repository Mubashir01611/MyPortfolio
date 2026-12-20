import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AdminMessage } from './admin.models';
import { AdminService } from './admin.service';
import { AuthService } from './auth.service';
import { NoIndex } from './no-index';

type Filter = 'all' | 'unread';

@Component({
  selector: 'app-admin-inbox',
  imports: [DatePipe],
  hostDirectives: [NoIndex],
  template: `
    <section class="section">
      <div class="container">
        <header class="bar">
          <div>
            <h1>Inbox</h1>
            <p class="count">{{ unreadCount() }} unread · {{ messages().length }} total</p>
          </div>
          <div class="bar__actions">
            <div class="tabs" role="group" aria-label="Filter messages">
              <button type="button" class="btn btn--small" [class.btn--ghost]="filter() !== 'all'" (click)="filter.set('all')">All</button>
              <button type="button" class="btn btn--small" [class.btn--ghost]="filter() !== 'unread'" (click)="filter.set('unread')">Unread</button>
            </div>
            <button type="button" class="btn btn--small btn--ghost" (click)="load()" [disabled]="loading()">Refresh</button>
            <button type="button" class="btn btn--small btn--ghost" (click)="logout()">Sign out</button>
          </div>
        </header>

        @if (error(); as message) {
          <p class="notice notice--error" role="alert">{{ message }}</p>
        }

        @if (loading() && !messages().length) {
          <p class="empty">Loading messages…</p>
        } @else if (!visible().length) {
          <p class="empty">{{ filter() === 'unread' ? 'No unread messages.' : 'No messages yet.' }}</p>
        } @else {
          <ul class="list">
            @for (m of visible(); track m.id) {
              <li class="card item" [class.item--unread]="!m.isRead">
                <button type="button" class="item__head" (click)="toggle(m)" [attr.aria-expanded]="openId() === m.id">
                  <span class="dot" [class.dot--on]="!m.isRead" aria-hidden="true"></span>
                  <span class="who">
                    <strong>{{ m.name }}</strong>
                    <span class="subject">{{ m.subject }}</span>
                  </span>
                  <time class="when" [attr.datetime]="m.createdAtUtc">{{ m.createdAtUtc | date: 'medium' }}</time>
                </button>

                @if (openId() === m.id) {
                  <div class="item__body">
                    <p class="from">From <a [href]="'mailto:' + m.email">{{ m.email }}</a></p>
                    <p class="text">{{ m.message }}</p>
                    <div class="row">
                      <a class="btn btn--small" [href]="reply(m)">Reply by email</a>
                      <button type="button" class="btn btn--small btn--ghost" (click)="setRead(m, !m.isRead)">
                        Mark as {{ m.isRead ? 'unread' : 'read' }}
                      </button>
                      @if (confirmId() === m.id) {
                        <button type="button" class="btn btn--small btn--danger" (click)="remove(m)">Confirm delete</button>
                        <button type="button" class="btn btn--small btn--ghost" (click)="confirmId.set(null)">Cancel</button>
                      } @else {
                        <button type="button" class="btn btn--small btn--danger" (click)="confirmId.set(m.id)">Delete</button>
                      }
                    </div>
                  </div>
                }
              </li>
            }
          </ul>
        }
      </div>
    </section>
  `,
  styles: `
    .bar {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    h1 {
      margin: 0;
      font-size: 1.8rem;
    }
    .count {
      margin: 0.2rem 0 0;
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .bar__actions,
    .tabs,
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .list {
      display: grid;
      gap: 0.75rem;
    }
    .item {
      padding: 0;
      overflow: hidden;
    }
    .item--unread {
      border-left: 3px solid var(--accent);
    }
    .item__head {
      display: flex;
      align-items: center;
      gap: 0.9rem;
      width: 100%;
      padding: 1rem 1.25rem;
      background: transparent;
      border: 0;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
      &:hover {
        background: var(--surface-2);
      }
    }
    .dot {
      flex: none;
      width: 0.6rem;
      height: 0.6rem;
      border-radius: 50%;
      background: transparent;
      border: 1px solid var(--border);
    }
    .dot--on {
      background: var(--accent);
      border-color: var(--accent);
    }
    .who {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-width: 0;
    }
    .subject {
      overflow: hidden;
      color: var(--text-muted);
      font-size: 0.9rem;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .when {
      flex: none;
      color: var(--text-muted);
      font-size: 0.8rem;
    }
    .item__body {
      padding: 0 1.25rem 1.25rem 2.8rem;
    }
    .from {
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .text {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
    .empty {
      padding: 2rem 0;
      color: var(--text-muted);
      text-align: center;
    }
    @media (max-width: 600px) {
      .when {
        display: none;
      }
    }
  `,
})
export class AdminInbox {
  private readonly admin = inject(AdminService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly messages = signal<AdminMessage[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly filter = signal<Filter>('all');
  protected readonly openId = signal<string | null>(null);
  protected readonly confirmId = signal<string | null>(null);

  protected readonly unreadCount = computed(() => this.messages().filter((m) => !m.isRead).length);
  protected readonly visible = computed(() =>
    this.filter() === 'unread' ? this.messages().filter((m) => !m.isRead) : this.messages(),
  );

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.admin.list().subscribe({
      next: (messages) => {
        this.messages.set(messages);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load the messages. Check that the API is running and try Refresh.');
        this.loading.set(false);
      },
    });
  }

  /** Opening a message marks it as read, like a normal mail client. */
  protected toggle(message: AdminMessage): void {
    this.confirmId.set(null);
    if (this.openId() === message.id) {
      this.openId.set(null);
      return;
    }
    this.openId.set(message.id);
    if (!message.isRead) {
      this.setRead(message, true);
    }
  }

  protected setRead(message: AdminMessage, isRead: boolean): void {
    this.admin.setRead(message.id, isRead).subscribe({
      next: () => this.messages.update((list) => list.map((m) => (m.id === message.id ? { ...m, isRead } : m))),
      error: () => this.error.set('Could not update the message.'),
    });
  }

  protected remove(message: AdminMessage): void {
    this.admin.delete(message.id).subscribe({
      next: () => {
        this.messages.update((list) => list.filter((m) => m.id !== message.id));
        this.openId.set(null);
        this.confirmId.set(null);
      },
      error: () => this.error.set('Could not delete the message.'),
    });
  }

  protected reply(message: AdminMessage): string {
    return `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;
  }

  protected logout(): void {
    this.auth.logout();
    void this.router.navigate(['/admin/login']);
  }
}
