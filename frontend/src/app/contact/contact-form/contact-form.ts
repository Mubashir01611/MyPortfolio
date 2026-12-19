import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { toSubmitError } from '../contact-errors';
import { CONTACT_LIMITS } from '../contact.models';
import { ContactService } from '../contact.service';

type FieldName = 'name' | 'email' | 'subject' | 'message';
type Status = 'idle' | 'sending' | 'sent';

const LABELS: Record<FieldName, string> = {
  name: 'Name',
  email: 'Email',
  subject: 'Subject',
  message: 'Message',
};

@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule],
  templateUrl: './contact-form.html',
  styleUrl: './contact-form.scss',
})
export class ContactForm {
  private readonly contactService = inject(ContactService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly limits = CONTACT_LIMITS;

  // The form model. Validators give instant feedback; the API re-validates everything.
  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(CONTACT_LIMITS.nameMax)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(CONTACT_LIMITS.emailMax)]],
    subject: ['', [Validators.required, Validators.maxLength(CONTACT_LIMITS.subjectMax)]],
    message: [
      '',
      [Validators.required, Validators.minLength(CONTACT_LIMITS.messageMin), Validators.maxLength(CONTACT_LIMITS.messageMax)],
    ],
  });

  // Signals: when one changes, Angular re-renders just the parts of the template that read it.
  protected readonly status = signal<Status>('idle');
  protected readonly formError = signal<string | null>(null); // a problem that is not tied to one field

  protected submit(): void {
    if (this.status() === 'sending') {
      return; // ignore double clicks while a request is in flight
    }
    this.formError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched(); // reveal every error at once
      return;
    }

    this.status.set('sending');
    this.contactService
      .send(this.form.getRawValue())
      .pipe(finalize(() => this.status.update((s) => (s === 'sending' ? 'idle' : s))))
      .subscribe({
        next: () => {
          this.form.reset();
          this.status.set('sent');
        },
        error: (error: unknown) => this.showError(error),
      });
  }

  protected sendAnother(): void {
    this.status.set('idle');
  }

  /** The message shown under a field, or null when there is nothing to show. */
  protected errorFor(name: FieldName): string | null {
    const control = this.form.controls[name];
    if (!control.invalid || !(control.touched || control.dirty)) {
      return null;
    }
    if (control.hasError('server')) return control.getError('server') as string;
    if (control.hasError('required')) return `${LABELS[name]} is required.`;
    if (control.hasError('email')) return 'Enter a valid email address.';
    if (control.hasError('minlength')) return `${LABELS[name]} must be at least ${CONTACT_LIMITS.messageMin} characters.`;
    if (control.hasError('maxlength')) return `${LABELS[name]} is too long.`;
    return 'Invalid value.';
  }

  private showError(error: unknown): void {
    const submitError = toSubmitError(error);

    switch (submitError.kind) {
      case 'validation': {
        // The API names the fields it rejected ("email", "message"...): attach each message to its control.
        let unmatched = false;
        for (const [field, messages] of Object.entries(submitError.fieldErrors)) {
          const control = this.form.get(field);
          if (control) {
            control.setErrors({ server: messages[0] }); // cleared automatically when the user edits the field
            control.markAsTouched();
          } else {
            unmatched = true;
          }
        }
        if (unmatched) {
          this.formError.set('Some details were rejected. Please check the form and try again.');
        }
        break;
      }
      case 'rate-limited':
        this.formError.set('Too many messages in a short time. Please wait a minute and try again.');
        break;
      case 'network':
        this.formError.set('Could not reach the server. Please check your connection and try again.');
        break;
      default:
        this.formError.set(
          submitError.traceId
            ? `Something went wrong on our side. Please try again later (reference: ${submitError.traceId}).`
            : 'Something went wrong on our side. Please try again later.',
        );
    }
  }
}
