/**
 * Signup logic: validates the body, checks for an existing account, hashes the
 * password, creates the user, and issues an opaque session token.
 *
 * Sessions are kept in memory only (no email verification, no recovery, per NFR-006):
 * a token maps to a user id until the process restarts. That is enough for this story
 * and for `GET /auth/me` to recognise the token this endpoint returns.
 */
import { randomUUID } from "node:crypto";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

import { type SignupIn, type SignupOut } from "../api-models.js";
import { db } from "../db.js";
import { ERR_EMAIL_ALREADY_REGISTERED } from "../errors.js";
import { users } from "../schema.js";

const BCRYPT_ROUNDS = 10;

/** In-memory session store: token -> user id. Cleared when the process restarts. */
const sessions = new Map<string, string>();

export class EmailAlreadyRegisteredError extends Error {
  constructor() {
    super(ERR_EMAIL_ALREADY_REGISTERED.message);
    this.name = "EmailAlreadyRegisteredError";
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
