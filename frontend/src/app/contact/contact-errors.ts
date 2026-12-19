import { HttpErrorResponse } from '@angular/common/http';
import { ProblemDetails } from './contact.models';

/** Every way a submit can fail, reduced to cases the UI knows how to show. */
export type SubmitError =
  | { kind: 'validation'; fieldErrors: Record<string, string[]> } // 400: the server rejected specific fields
  | { kind: 'rate-limited' }                                      // 429: too many submissions from this IP
  | { kind: 'network' }                                           // status 0: no HTTP answer at all
  | { kind: 'unexpected'; traceId?: string };                     // 5xx or anything else

/**
 * Translates a failed HTTP call into a SubmitError.
 *
 * Status 0 deserves a note: the browser reports it when it never got a usable response, e.g. the API is
 * down, there is no internet, or CORS blocked the call (the browser hides the real reason from JavaScript;
 * look at the DevTools console to tell them apart).
 */
export function toSubmitError(error: unknown): SubmitError {
  if (!(error instanceof HttpErrorResponse)) {
    return { kind: 'unexpected' };
  }
  if (error.status === 0) {
    return { kind: 'network' };
  }

  const problem = (error.error ?? undefined) as ProblemDetails | undefined;

  if (error.status === 400 && problem?.errors) {
    return { kind: 'validation', fieldErrors: problem.errors };
  }
  if (error.status === 429) {
    return { kind: 'rate-limited' };
  }
  return { kind: 'unexpected', traceId: problem?.traceId };
}
