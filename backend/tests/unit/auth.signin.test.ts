import { describe, expect, it } from "vitest";

import { SigninIn } from "../../src/api-models.js";
import { InvalidCredentialsError, signin, signup, userIdForToken } from "../../src/auth/service.js";

const pw = "P@ssw0rd!"; // a fixed example password for these tests, not a real credential
const wrongPw = "WrongPass!9";

function makeSigninIn(overrides: Partial<SigninIn> = {}): SigninIn {
  return { email: "alice@example.com", password: pw, ...overrides };
}

describe("signin", () => {
  it("ac004 signs in with the correct email and password and returns a working session", async () => {
    await signup({ email: "alice@example.com", password: pw });

    const result = await signin(makeSigninIn());

    expect(result.token).toBeTruthy();
    expect(result.user.email).toBe("alice@example.com");
    expect(userIdForToken(result.token)).toBe(result.user.id);
  }, 20000);

  it("ac005 rejects a wrong password with the generic invalid credentials error", async () => {
    await signup({ email: "bob@example.com", password: pw });

    await expect(
      signin(makeSigninIn({ email: "bob@example.com", password: wrongPw })),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  }, 20000);

  it("ac005 rejects an unknown email with the generic invalid credentials error", async () => {
    await expect(
      signin(makeSigninIn({ email: "unknown@example.com", password: pw })),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  }, 20000);

  it("ac005 gives the identical generic message for a wrong password and an unknown email", async () => {
    await signup({ email: "carol@example.com", password: pw });

    let wrongPasswordMessage = "";
    let unknownEmailMessage = "";

    try {
      await signin(makeSigninIn({ email: "carol@example.com", password: wrongPw }));
    } catch (error) {
      wrongPasswordMessage = (error as Error).message;
    }

    try {
      await signin(makeSigninIn({ email: "dave-unknown@example.com", password: pw }));
    } catch (error) {
      unknownEmailMessage = (error as Error).message;
    }

    expect(wrongPasswordMessage).toBeTruthy();
    expect(wrongPasswordMessage).toBe(unknownEmailMessage);
  }, 20000);
});

describe("SigninIn validation", () => {
  it("ac005 rejects a missing email", () => {
    const parsed = SigninIn.safeParse({ password: pw });
    expect(parsed.success).toBe(false);
  });

  it("ac005 rejects a missing password", () => {
    const parsed = SigninIn.safeParse({ email: "erin@example.com" });
    expect(parsed.success).toBe(false);
  });
});
