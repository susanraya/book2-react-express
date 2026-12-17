import { describe, expect, it } from "vitest";

import {
  currentUser,
  signout,
  signup,
  UnauthenticatedError,
  userIdForToken,
} from "../../src/auth/service.js";
import { createSession } from "../../src/auth/session.js";

const pw = "P@ssw0rd!"; // a fixed example password for these tests, not a real credential

describe("signout", () => {
  it("ac006 revokes a live session token so it no longer resolves to a user", async () => {
    const { token } = await signup({ email: "ivy@example.com", password: pw });

    const result = await signout(token);

    expect(result.signedOut).toBe(true);
    expect(userIdForToken(token)).toBeUndefined();
  }, 20000);

  it("ac006 rejects signing out with no token", async () => {
    await expect(signout(undefined)).rejects.toBeInstanceOf(UnauthenticatedError);
  });

  it("ac006 rejects signing out with an unknown token", async () => {
    await expect(signout("not-a-real-token")).rejects.toBeInstanceOf(UnauthenticatedError);
  });

  it("ac006 rejects a second sign-out with the same (already revoked) token", async () => {
    const { token } = await signup({ email: "jack@example.com", password: pw });

    await signout(token);

    await expect(signout(token)).rejects.toBeInstanceOf(UnauthenticatedError);
  }, 20000);

  it("ac007 leaves the revoked token unable to reach the signed-in user afterwards", async () => {
    const { token, user } = await signup({ email: "kate@example.com", password: pw });

    await signout(token);

    expect(userIdForToken(token)).toBeUndefined();
    expect(user).toBeTruthy();
  }, 20000);

  it("ac012 blocks GET /auth/me-style access through a just-signed-out token", async () => {
    const { token } = await signup({ email: "liam@example.com", password: pw });

    await signout(token);

    await expect(currentUser(token)).rejects.toBeInstanceOf(UnauthenticatedError);
  }, 20000);
});

describe("session expiry", () => {
  it("ac011 rejects a token once it is past its expiry", async () => {
    const { user } = await signup({ email: "maya@example.com", password: pw });
    const expiredToken = createSession(user.id, -1);

    expect(userIdForToken(expiredToken)).toBeUndefined();
    await expect(currentUser(expiredToken)).rejects.toBeInstanceOf(UnauthenticatedError);
  }, 20000);

  it("ac011 accepts a token that has not yet reached its expiry", async () => {
    const { user } = await signup({ email: "noah@example.com", password: pw });
    const freshToken = createSession(user.id, 60_000);

    expect(userIdForToken(freshToken)).toBe(user.id);
    const result = await currentUser(freshToken);
    expect(result.user.id).toBe(user.id);
  }, 20000);

  it("ac011 lets a user sign in again after their session has expired", async () => {
    await signup({ email: "olive@example.com", password: pw });
    const database = await (await import("../../src/db.js")).db();
    const { users } = await import("../../src/schema.js");
    const { eq } = await import("drizzle-orm");
    const [account] = await database
      .select()
      .from(users)
      .where(eq(users.email, "olive@example.com"));
    const expiredToken = createSession(account.id, -1);

    expect(userIdForToken(expiredToken)).toBeUndefined();

    const { signin } = await import("../../src/auth/service.js");
    const resignin = await signin({ email: "olive@example.com", password: pw });
    expect(resignin.token).toBeTruthy();
    expect(userIdForToken(resignin.token)).toBe(account.id);
  }, 20000);
});
