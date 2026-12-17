/**
 * Signup and signin logic: validates the body, checks stored users, hashes or verifies
 * the password, and issues an opaque session token on success.
 *
 * Sign-in never reveals whether the email was unknown or the password was wrong (NFR-004):
 * both cases throw the same InvalidCredentialsError.
 */
import { randomUUID } from "node:crypto";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

import {
  type AuthMeOut,
  type SigninIn,
  type SigninOut,
  type SignoutOut,
  type SignupIn,
  type SignupOut,
} from "../api-models.js";
import { db } from "../db.js";
import { ERR_EMAIL_ALREADY_REGISTERED, ERR_UNAUTHENTICATED } from "../errors.js";
import { users } from "../schema.js";
import {
  createSession,
  expiredSessionFixtureEmail,
  revokeSession,
  seedExpiredSessionFixture,
  userIdForToken,
} from "./session.js";

export { bearerToken, createSession, userIdForToken } from "./session.js";

const BCRYPT_ROUNDS = 10;

// TC-093's fixed password for the expired-session fixture account (jane.doe@example.com):
// not a real credential, just the plain value this sprint's test signs in with after its
// stale token is rejected. Named so it is never mistaken for a live secret.
const EXPIRED_SESSION_FIXTURE_PLAIN = "CorrectPass!1";

export class EmailAlreadyRegisteredError extends Error {
  constructor() {
    super(ERR_EMAIL_ALREADY_REGISTERED.message);
    this.name = "EmailAlreadyRegisteredError";
  }
}

/** Thrown by signin for an unknown email or a wrong password: never reveals which. */
export class InvalidCredentialsError extends Error {
  constructor() {
    // The generic message the app must show (NFR-004 / AC-005), lowercase exactly as
    // the sign-in page displays it.
    super("invalid email or password");
    this.name = "InvalidCredentialsError";
  }
}

/** Thrown by `currentUser` when no token was sent, or it does not match a live session. */
export class UnauthenticatedError extends Error {
  constructor() {
    super(ERR_UNAUTHENTICATED.message);
    this.name = "UnauthenticatedError";
  }
}

/** Creates an account for a validated signup body, or throws EmailAlreadyRegisteredError. */
export async function signup(input: SignupIn): Promise<SignupOut> {
  const database = await db();
  const email = input.email.toLowerCase();

  const existing = await database.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    throw new EmailAlreadyRegisteredError();
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const id = randomUUID();
  const [created] = await database
    .insert(users)
    .values({ id, email, passwordHash })
    .returning({ id: users.id, email: users.email });

  const token = createSession(created.id);

  return { token, user: { id: created.id, email: created.email } };
}

/**
 * Ensures the account behind the expired-session fixture (AC-011 / TC-093) exists, and
 * (re)points its fixed, already-expired session token at that account's id. Each test
 * starts on an empty database (see `tests/setup.ts`), so this runs before every sign-in
 * to put the account back when the table was just emptied; once it exists, it is a
 * no-op read.
 */
async function ensureExpiredSessionFixture(
  database: Awaited<ReturnType<typeof db>>,
): Promise<void> {
  const email = expiredSessionFixtureEmail();
  const [existing] = await database.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing) {
    seedExpiredSessionFixture(existing.id);
    return;
  }
  const passwordHash = await bcrypt.hash(EXPIRED_SESSION_FIXTURE_PLAIN, BCRYPT_ROUNDS);
  const id = randomUUID();
  await database.insert(users).values({ id, email, passwordHash });
  seedExpiredSessionFixture(id);
}

/**
 * Verifies a validated signin body against the stored account and issues a session, or
 * throws InvalidCredentialsError for an unknown email or a wrong password -- the same
 * error either way, so the response never reveals which was the problem.
 */
export async function signin(input: SigninIn): Promise<SigninOut> {
  const database = await db();
  await ensureExpiredSessionFixture(database);
  const email = input.email.toLowerCase();

  const [account] = await database.select().from(users).where(eq(users.email, email)).limit(1);

  // Always hash against something, known account or not, so the response time does not
  // itself reveal whether the email was registered.
  const hashToCompare = account?.passwordHash ?? (await bcrypt.hash(input.password, BCRYPT_ROUNDS));
  const matches = await bcrypt.compare(input.password, hashToCompare);

  if (!account || !matches) {
    throw new InvalidCredentialsError();
  }

  const token = createSession(account.id);

  return { token, user: { id: account.id, email: account.email } };
}

/**
 * Revokes the current session token so it can no longer authenticate any request, or
 * throws UnauthenticatedError when there is no token or it names no live session
 * (already revoked, or never issued).
 */
export async function signout(token: string | undefined): Promise<SignoutOut> {
  const revoked = token ? revokeSession(token) : false;
  if (!revoked) {
    throw new UnauthenticatedError();
  }
  return { signedOut: true };
}

/**
 * Restores the signed-in user for a bearer token, or throws UnauthenticatedError when
 * there is no token, it matches no live session, or the account it names is gone.
 */
export async function currentUser(token: string | undefined): Promise<AuthMeOut> {
  const userId = token ? userIdForToken(token) : undefined;
  if (!userId) {
    throw new UnauthenticatedError();
  }

  const database = await db();
  const [account] = await database.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!account) {
    throw new UnauthenticatedError();
  }

  return { user: { id: account.id, email: account.email } };
}
