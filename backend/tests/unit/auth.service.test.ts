import { describe, expect, it } from "vitest";

import { SignupIn } from "../../src/api-models.js";
import { EmailAlreadyRegisteredError, signup, userIdForToken } from "../../src/auth/service.js";
import { db } from "../../src/db.js";
import { users } from "../../src/schema.js";

const pw = "P@ssw0rd!"; // a fixed example password for these tests, not a real credential
const otherPw = "Different!Pw1";

function makeSignupIn(overrides: Partial<SignupIn> = {}): SignupIn {
  return { email: "alice@example.com", password: pw, ...overrides };
}

describe("signup", () => {
  it("ac001 creates the account, hashes the password and returns a working session", async () => {
    const input = makeSignupIn();
    const result = await signup(input);

    expect(result.user.email).toBe(input.email);
    expect(result.token).toBeTruthy();
    expect((result as unknown as Record<string, unknown>).password).toBeUndefined();
    expect(userIdForToken(result.token)).toBe(result.user.id);

    const database = await db();
    const rows = await database.select().from(users);
    expect(rows).toHaveLength(1);
    expect(rows[0].passwordHash).not.toBe(input.password);
    expect(rows[0].passwordHash).toMatch(/^\$2[aby]\$/);
  }, 20000);

  it("ac002 rejects a second signup for an email already registered", async () => {
    const input = makeSignupIn({ email: "carol@example.com" });
    await signup(input);

    await expect(
      signup(makeSignupIn({ email: "carol@example.com", password: otherPw })),
    ).rejects.toBeInstanceOf(EmailAlreadyRegisteredError);

    const database = await db();
    const rows = await database.select().from(users);
    expect(rows).toHaveLength(1);
  }, 20000);

  it("ac002 treats email case-insensitively as the same account", async () => {
    await signup(makeSignupIn({ email: "dan@example.com" }));

    await expect(signup(makeSignupIn({ email: "Dan@Example.com" }))).rejects.toBeInstanceOf(
      EmailAlreadyRegisteredError,
    );
  }, 20000);
});

describe("SignupIn validation", () => {
  it("ac003 rejects a missing email", () => {
    const parsed = SignupIn.safeParse({ password: pw });
    expect(parsed.success).toBe(false);
  });

  it("ac003 rejects a missing password", () => {
    const parsed = SignupIn.safeParse({ email: "erin@example.com" });
    expect(parsed.success).toBe(false);
  });

  it("ac003 rejects a malformed email", () => {
    const parsed = SignupIn.safeParse({ email: "erin.example.com", password: pw });
    expect(parsed.success).toBe(false);
  });
});
