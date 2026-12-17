import { describe, expect, it } from "vitest";

import { signout, signup, UnauthenticatedError, userIdForToken } from "../../src/auth/service.js";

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
});
