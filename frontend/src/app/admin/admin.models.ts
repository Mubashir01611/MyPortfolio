/** Mirrors the API's admin contract (backend/Portfolio.Application, Admin folder). */

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  expiresAtUtc: string;
}

export interface AdminMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAtUtc: string;
  isRead: boolean;
}
