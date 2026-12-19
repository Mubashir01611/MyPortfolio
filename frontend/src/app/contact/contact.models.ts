/** What we send. Mirrors the API's CreateContactMessageRequest (backend/Portfolio.Application). */
export interface CreateContactMessageRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/** What the API answers on success (201). Mirrors ContactMessageResponse. */
export interface ContactMessageResponse {
  id: string;
  createdAtUtc: string;
}

/**
 * The shape of every error body the API sends (RFC 9457 "problem details").
 * `errors` is only present for validation failures (HTTP 400); `traceId` for unexpected ones (HTTP 500).
 */
export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  traceId?: string;
  errors?: Record<string, string[]>;
}

/**
 * Same limits as the backend (ContactMessage.NameMaxLength etc.). They are repeated here ONLY to give
 * instant feedback while typing; the server re-checks everything and stays the authority.
 */
export const CONTACT_LIMITS = {
  nameMax: 100,
  emailMax: 254,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 4000,
} as const;
