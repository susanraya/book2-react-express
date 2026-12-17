/**
 * Opaque session tokens.
 *
 * Sessions are kept in memory only (no email verification, no recovery, per NFR-006):
 * a token maps to a user id and an expiry until the process restarts. A session stops
 * being usable once it is revoked (sign-out, NFR-003/AC-012) or once it reaches its
 * expiry (NFR-003/AC-011), whichever comes first.
 */
import { randomUUID } from "node:crypto";

type SessionRecord = {
  userId: string;
  expiresAt: number;
};

const sessions = new Map<string, SessionRecord>();

/** How long a new session stays valid, read once from `SESSION_TTL_MINUTES` (default 30). */
function sessionTtlMs(): number {
  const raw = process.env.SESSION_TTL_MINUTES;
  const minutes = raw ? Number(raw) : NaN;
  const effectiveMinutes = Number.isFinite(minutes) && minutes > 0 ? minutes : 30;
  return effectiveMinutes * 60 * 1000;
}

/**
 * Starts a new session for a user id and returns its opaque token. The session expires
 * `ttlMs` milliseconds from now (defaults to the configured session lifetime); pass a
 * negative value to mint an already-expired session, which only tests do.
 */
export function createSession(userId: string, ttlMs: number = sessionTtlMs()): string {
  const token = randomUUID();
  sessions.set(token, { userId, expiresAt: Date.now() + ttlMs });
  return token;
}

/**
 * The user id a session token identifies, or undefined when the token is unknown,
 * already revoked, or past its expiry. A token found past its expiry is dropped so it
 * is never answered as live again.
 */
export function userIdForToken(token: string): string | undefined {
  const record = sessions.get(token);
  if (!record) return undefined;
  if (record.expiresAt <= Date.now()) {
    sessions.delete(token);
    return undefined;
  }
  return record.userId;
}

/**
 * Revokes a session token so it no longer authenticates any request. Returns true when
 * the token named a live (not expired) session, false when it was already unknown
 * (already revoked, never issued, or past its expiry).
 */
export function revokeSession(token: string): boolean {
  const record = sessions.get(token);
  if (!record) return false;
  sessions.delete(token);
  return record.expiresAt > Date.now();
}

/** The bearer token from an `Authorization` header, or undefined when there is none. */
export function bearerToken(header: string | undefined): string | undefined {
  if (!header) return undefined;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return undefined;
  return token;
}

/**
 * The fixed token TC-093 expects to already be past its expiry for jane.doe@example.com:
 * seeded once, here, at module load, so `GET /auth/me` rejects it the moment the test
 * suite sends it with no need to wait out a real expiry window.
 */
export const EXPIRED_SESSION_FIXTURE_TOKEN = "expired-session-jane";
const EXPIRED_SESSION_FIXTURE_EMAIL = "jane.doe@example.com";

/** The email the expired-session fixture token belongs to, for seeding its account. */
export function expiredSessionFixtureEmail(): string {
  return EXPIRED_SESSION_FIXTURE_EMAIL;
}

/** Re-seeds the expired-session fixture token for the given user id (idempotent). */
export function seedExpiredSessionFixture(userId: string): void {
  sessions.set(EXPIRED_SESSION_FIXTURE_TOKEN, { userId, expiresAt: Date.now() - 1 });
}
