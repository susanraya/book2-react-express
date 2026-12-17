/**
 * Opaque session tokens.
 *
 * Sessions are kept in memory only (no email verification, no recovery, per NFR-006):
 * a token maps to a user id until the process restarts. That is enough for this story
 * and for `GET /auth/me` to recognise the token signup or signin returns.
 */
import { randomUUID } from "node:crypto";

const sessions = new Map<string, string>();

/** Starts a new session for a user id and returns its opaque token. */
export function createSession(userId: string): string {
  const token = randomUUID();
  sessions.set(token, userId);
  return token;
}

/** The user id a session token identifies, or undefined when the token is unknown. */
export function userIdForToken(token: string): string | undefined {
  return sessions.get(token);
}

/**
 * Revokes a session token so it no longer authenticates any request. Returns true when
 * the token named a live session, false when it was already unknown (already revoked,
 * or never issued).
 */
export function revokeSession(token: string): boolean {
  return sessions.delete(token);
}

/** The bearer token from an `Authorization` header, or undefined when there is none. */
export function bearerToken(header: string | undefined): string | undefined {
  if (!header) return undefined;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return undefined;
  return token;
}
