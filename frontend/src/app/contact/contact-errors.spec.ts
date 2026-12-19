import { HttpErrorResponse } from '@angular/common/http';
import { toSubmitError } from './contact-errors';

const httpError = (status: number, body?: unknown) => new HttpErrorResponse({ status, error: body });

describe('toSubmitError', () => {
  it('maps 400 with field errors to a validation error', () => {
    const result = toSubmitError(httpError(400, { errors: { email: ['bad'] } }));
    expect(result).toEqual({ kind: 'validation', fieldErrors: { email: ['bad'] } });
  });

  it('maps 429 to rate-limited (the API sends an empty body)', () => {
    expect(toSubmitError(httpError(429))).toEqual({ kind: 'rate-limited' });
  });

  it('maps status 0 to a network error', () => {
    expect(toSubmitError(httpError(0))).toEqual({ kind: 'network' });
  });

  it('maps 500 to unexpected and keeps the traceId', () => {
    expect(toSubmitError(httpError(500, { traceId: 'abc' }))).toEqual({ kind: 'unexpected', traceId: 'abc' });
  });

  it('maps 400 without field errors to unexpected', () => {
    expect(toSubmitError(httpError(400, { title: 'Bad' })).kind).toBe('unexpected');
  });

  it('maps a non-HTTP error to unexpected', () => {
    expect(toSubmitError(new Error('boom'))).toEqual({ kind: 'unexpected' });
  });
});
