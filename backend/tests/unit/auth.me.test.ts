import { describe, expect, it } from "vitest";

import { bearerToken, currentUser, signup, UnauthenticatedError } from "../../src/auth/service.js";

const pw = "P@ssw0rd!"; // a fixed example password for these tests, not a real credential

describe("currentUser", () => {
  it("ac009 returns the signed-in user for a valid session token", async () => {
    const { token, user } = await signup({ email: "frank@example.com", password: pw });

    const result = await currentUser(token);

    expect(result.user).toEqual(user);
  }, 20000);

  it("ac008 rejects when no token is sent", async () => {
    await expect(currentUser(undefined)).rejects.toBeInstanceOf(UnauthenticatedError);
  });

  it("ac008 rejects an invalid or expired token", async () => {
    await expect(currentUser("expired-token-abc123")).rejects.toBeInstanceOf(UnauthenticatedError);
  });
});

describe("bearerToken", () => {
  it("ac009 extracts the token from a Bearer Authorization header", () => {
    expect(bearerToken("Bearer my-token")).toBe("my-token");
  });

  it("ac008 returns undefined when there is no Authorization header", () => {
    expect(bearerToken(undefined)).toBeUndefined();
  });

  it("ac008 returns undefined for a header that is not a Bearer scheme", () => {
    expect(bearerToken("Basic abc123")).toBeUndefined();
  });
});
