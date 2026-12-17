import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-001 signup", () => {
  it("TC-025 successful signup creates account and session", async () => {
    const app = createApp();
    const pw = "P@ssw0rd!";

    const signupResponse = await request(app).post("/auth/signup").send({
      email: "alice@example.com",
      password: pw,
    });

    expect(signupResponse.status).toBe(201);
    expect(signupResponse.body.token).toBeTruthy();
    expect(signupResponse.body.user).toBeTruthy();
    expect(signupResponse.body.user.email).toBe("alice@example.com");

    const bodyAsText = JSON.stringify(signupResponse.body);
    expect(bodyAsText).not.toContain(pw);

    const tok = signupResponse.body.token;

    const meResponse = await request(app).get("/auth/me").set("Authorization", `Bearer ${tok}`);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.user.email).toBe("alice@example.com");
    expect(JSON.stringify(meResponse.body)).not.toContain(pw);
  });

  it("TC-027 signup rejected when email already registered", async () => {
    const app = createApp();
    const originalPw = "Carol123!";
    const newPw = "NewPass456!";

    const firstSignup = await request(app).post("/auth/signup").send({
      email: "carol@example.com",
      password: originalPw,
    });
    expect(firstSignup.status).toBe(201);

    const duplicateSignup = await request(app).post("/auth/signup").send({
      email: "carol@example.com",
      password: newPw,
    });

    expect(duplicateSignup.status).toBe(409);
    expect(duplicateSignup.body.message).toBeTruthy();
    expect(duplicateSignup.body.token).toBeUndefined();

    const signin = await request(app).post("/auth/signin").send({
      email: "carol@example.com",
      password: originalPw,
    });

    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
  });

  it("TC-029 signup rejected for missing or malformed input", async () => {
    const app = createApp();
    const pw = "Secret123!";

    const missingEmail = await request(app).post("/auth/signup").send({
      password: pw,
    });
    expect(missingEmail.status).toBe(400);
    expect(missingEmail.body.message).toBeTruthy();

    const missingPassword = await request(app).post("/auth/signup").send({
      email: "erin@example.com",
    });
    expect(missingPassword.status).toBe(400);
    expect(missingPassword.body.message).toBeTruthy();

    const malformedEmail = await request(app).post("/auth/signup").send({
      email: "erin.example.com",
      password: pw,
    });
    expect(malformedEmail.status).toBe(400);
    expect(malformedEmail.body.message).toBeTruthy();

    const signinAttempt = await request(app).post("/auth/signin").send({
      email: "erin@example.com",
      password: pw,
    });
    expect(signinAttempt.status).not.toBe(200);
  });
});
