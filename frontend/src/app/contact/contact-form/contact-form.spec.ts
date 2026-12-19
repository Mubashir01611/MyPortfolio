import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ContactService } from '../contact.service';
import { ContactMessageResponse } from '../contact.models';
import { ContactForm } from './contact-form';

describe('ContactForm', () => {
  let fixture: ComponentFixture<ContactForm>;
  let root: HTMLElement;
  const send = vi.fn();

  const setValue = (id: string, value: string) => {
    const el = root.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)!;
    el.value = value;
    el.dispatchEvent(new Event('input'));
  };
  const fillValidForm = () => {
    setValue('name', 'Ada');
    setValue('email', 'ada@example.com');
    setValue('subject', 'Hello');
    setValue('message', 'A message long enough to be valid.');
  };
  const submit = async () => {
    root.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    send.mockReset();
    await TestBed.configureTestingModule({
      imports: [ContactForm],
      providers: [{ provide: ContactService, useValue: { send } }],
    }).compileComponents();

    fixture = TestBed.createComponent(ContactForm);
    root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('does not call the API and shows errors when the form is empty', async () => {
    await submit();

    expect(send).not.toHaveBeenCalled();
    expect(root.querySelectorAll('.field-error').length).toBe(4);
    expect(root.textContent).toContain('Name is required.');
  });

  it('rejects an invalid email and a too-short message locally', async () => {
    fillValidForm();
    setValue('email', 'not-an-email');
    setValue('message', 'short');
    await submit();

    expect(send).not.toHaveBeenCalled();
    expect(root.textContent).toContain('Enter a valid email address.');
    expect(root.textContent).toContain('at least 10 characters');
  });

  it('sends the values and shows the thank-you message on success', async () => {
    send.mockReturnValue(of({ id: '1', createdAtUtc: 'x' } satisfies ContactMessageResponse));
    fillValidForm();
    await submit();

    expect(send).toHaveBeenCalledWith({
      name: 'Ada',
      email: 'ada@example.com',
      subject: 'Hello',
      message: 'A message long enough to be valid.',
    });
    expect(root.querySelector('.notice--success')).not.toBeNull();
    expect(root.querySelector('form')).toBeNull();
  });

  it('disables the button and ignores a second submit while sending', async () => {
    send.mockReturnValue(new Subject<ContactMessageResponse>()); // never completes
    fillValidForm();
    await submit();
    await submit();

    expect(send).toHaveBeenCalledTimes(1);
    expect(root.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled).toBe(true);
  });

  it('shows the API field errors under the right field (HTTP 400)', async () => {
    send.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 400, error: { errors: { email: ['Server says no.'] } } })),
    );
    fillValidForm();
    await submit();

    expect(root.querySelector('#email-error')?.textContent).toContain('Server says no.');
  });

  it('shows a friendly message on rate limiting (HTTP 429)', async () => {
    send.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 429 })));
    fillValidForm();
    await submit();

    expect(root.querySelector('.notice--error')?.textContent).toContain('Too many messages');
  });

  it('shows a connection message when the server cannot be reached (status 0)', async () => {
    send.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    fillValidForm();
    await submit();

    expect(root.querySelector('.notice--error')?.textContent).toContain('Could not reach the server');
  });
});
