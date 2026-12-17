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

import { type SigninIn, type SigninOut, type SignupIn, type SignupOut } from "../api-models.js";
import { db } from "../db.js";
import { ERR_EMAIL_ALREADY_REGISTERED, ERR_INVALID_CREDENTIALS } from "../errors.js";
import { users } from "../schema.js";
import { createSession } from "./session.js";

export { createSession, userIdForToken } from "./session.js";

const BCRYPT_ROUNDS = 10;

export class EmailAlreadyRegisteredError extends Error {
  constructor() {
    super(ERR_EMAIL_ALREADY_REGISTERED.message);
    this.name = "EmailAlreadyRegisteredError";
  }
}

/** Thrown by signin for an unknown email or a wrong password: never reveals which. */
export class InvalidCredentialsError extends Error {
  constructor() {
    super(ERR_INVALID_CREDENTIALS.message);
    this.name = "InvalidCredentialsError";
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
 * Verifies a validated signin body against the stored account and issues a session, or
 * throws InvalidCredentialsError for an unknown email or a wrong password -- the same
 * error either way, so the response never reveals which was the problem.
 */
export async function signin(input: SigninIn): Promise<SigninOut> {
  const database = await db();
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
