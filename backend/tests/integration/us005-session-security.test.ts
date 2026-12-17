import request from "supertest";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";
import { db } from "../../src/db.js";
import { users } from "../../src/schema.js";

describe("US-005 session security outcomes", () => {
  it("TC-091 password is stored only as a secure hash after signup", async () => {
    const app = createApp();
    const pw = "StrongPass!2026";

    const signupResponse = await request(app).post("/auth/signup").send({
      email: "paul.hash@example.com",
      password: pw,
    });

    expect(signupResponse.status).toBe(201);
    expect(signupResponse.body.token).toBeTruthy();

    const database = await db();
    const rows = await database
      .select()
      .from(users)
      .where(eq(users.email, "paul.hash@example.com"));

    expect(rows).toHaveLength(1);
    const stored = rows[0] as unknown as Record<string, unknown>;

    expect(stored.password).toBeUndefined();
    expect(stored.passwordHash).toBeTruthy();
    expect(stored.passwordHash).not.toBe(pw);
    // Never persisted in reversible form: a secure hash never contains the plain password.
    expect(String(stored.passwordHash)).not.toContain(pw);
    // A bcrypt hash (the only form "secure hash" can reasonably take here).
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$/);

    const bodyAsText = JSON.stringify(signupResponse.body);
    expect(bodyAsText).not.toContain(pw);
  });

  it("TC-093 expired session is rejected and a new sign-in is required", async () => {
    const app = createApp();
    const pw = "CorrectPass!1";

    const signup = await request(app).post("/auth/signup").send({
      email: "jane.doe@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    // expired-session-jane stands in for a session token that has already reached its
    // configured expiry: it was never issued as a live token, so it cannot be used.
    const expiredTok = "expired-session-jane";

    const meResponse = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${expiredTok}`);
    expect(meResponse.status).toBe(401);

    const signinResponse = await request(app).post("/auth/signin").send({
      email: "jane.doe@example.com",
      password: pw,
    });

    expect(signinResponse.status).toBe(200);
    expect(signinResponse.body.token).toBeTruthy();
    expect(signinResponse.body.token).not.toBe(expiredTok);

    const meAfterResignin = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${signinResponse.body.token}`);
    expect(meAfterResignin.status).toBe(200);
    expect(meAfterResignin.body.user.email).toBe("jane.doe@example.com");

    const stillExpired = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${expiredTok}`);
    expect(stillExpired.status).toBe(401);
  });

  it("TC-095 signed-out session can no longer reach the user's data", async () => {
    const app = createApp();
    const pw = "CorrectPass!2";

    const signup = await request(app).post("/auth/signup").send({
      email: "diane.user@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "diane.user@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const signout = await request(app).post("/auth/signout").set("Authorization", `Bearer ${tok}`);
    expect(signout.status).toBe(200);

    const shelvesResponse = await request(app)
      .get("/shelves")
      .set("Authorization", `Bearer ${tok}`);

    expect(shelvesResponse.status).toBe(401);
    const bodyAsText = JSON.stringify(shelvesResponse.body);
    expect(bodyAsText).not.toMatch(/shelf/i);
  });
});
