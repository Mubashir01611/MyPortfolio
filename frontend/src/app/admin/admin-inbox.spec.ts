import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AdminMessage } from './admin.models';
import { AdminInbox } from './admin-inbox';
import { AdminService } from './admin.service';
import { AuthService } from './auth.service';

const msg = (id: string, isRead: boolean, name = `Person ${id}`): AdminMessage => ({
  id,
  name,
  email: `${id}@example.com`,
  subject: `Subject ${id}`,
  message: `Body of message ${id}`,
  createdAtUtc: '2026-01-01T10:00:00Z',
  isRead,
});

describe('AdminInbox', () => {
  let fixture: ComponentFixture<AdminInbox>;
  let root: HTMLElement;
  const admin = { list: vi.fn(), setRead: vi.fn(), delete: vi.fn() };
  const auth = { logout: vi.fn() };
  const navigate = vi.fn();

  const create = async (messages: AdminMessage[]) => {
    admin.list.mockReturnValue(of(messages));
    fixture = TestBed.createComponent(AdminInbox);
    root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const click = async (el: Element | null) => {
    (el as HTMLElement).click();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const buttonByText = (text: string) =>
    Array.from(root.querySelectorAll('button')).find((b) => b.textContent?.trim().startsWith(text)) ?? null;

  beforeEach(() => {
    Object.values(admin).forEach((m) => m.mockReset());
    auth.logout.mockReset();
    navigate.mockReset();
    TestBed.configureTestingModule({
      imports: [AdminInbox],
      providers: [
        { provide: AdminService, useValue: admin },
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: { navigate } },
      ],
    });
  });

  it('lists messages and shows the unread count', async () => {
    await create([msg('a', false), msg('b', true)]);

    expect(root.querySelectorAll('.item').length).toBe(2);
    expect(root.querySelector('.count')?.textContent).toContain('1 unread');
    expect(root.querySelector('.count')?.textContent).toContain('2 total');
  });

  it('shows an empty state', async () => {
    await create([]);
    expect(root.textContent).toContain('No messages yet.');
  });

  it('opening an unread message shows it and marks it as read', async () => {
    admin.setRead.mockReturnValue(of(undefined));
    await create([msg('a', false)]);

    await click(root.querySelector('.item__head'));

    expect(root.textContent).toContain('Body of message a');
    expect(admin.setRead).toHaveBeenCalledWith('a', true);
    expect(root.querySelector('.count')?.textContent).toContain('0 unread');
  });

  it('the Unread filter hides read messages', async () => {
    await create([msg('a', false), msg('b', true)]);

    await click(buttonByText('Unread'));

    expect(root.querySelectorAll('.item').length).toBe(1);
  });

  it('delete needs a confirmation click, then removes the message', async () => {
    admin.setRead.mockReturnValue(of(undefined));
    admin.delete.mockReturnValue(of(undefined));
    await create([msg('a', true)]);
    await click(root.querySelector('.item__head'));

    await click(buttonByText('Delete'));
    expect(admin.delete).not.toHaveBeenCalled();

    await click(buttonByText('Confirm delete'));
    expect(admin.delete).toHaveBeenCalledWith('a');
    expect(root.querySelectorAll('.item').length).toBe(0);
  });

  it('shows an error when loading fails', async () => {
    admin.list.mockReturnValue(throwError(() => new Error('boom')));
    fixture = TestBed.createComponent(AdminInbox);
    root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    fixture.detectChanges();

    expect(root.querySelector('.notice--error')?.textContent).toContain('Could not load');
  });

  it('sign out clears the session and goes to the login page', async () => {
    await create([]);

    await click(buttonByText('Sign out'));

    expect(auth.logout).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/admin/login']);
  });
});
