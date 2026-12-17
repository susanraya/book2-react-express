import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-002 signin", () => {
  it("TC-001 sign in with correct email and password", async () => {
    const app = createApp();
    const pw = "StrongPass!1";

    const signupResponse = await request(app).post("/auth/signup").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(signupResponse.status).toBe(201);

    const signinResponse = await request(app).post("/auth/signin").send({
      email: "alice@example.com",
      password: pw,
    });

    expect(signinResponse.status).toBe(200);
    expect(signinResponse.body.token).toBeTruthy();

    const tok = signinResponse.body.token;

    const meResponse = await request(app).get("/auth/me").set("Authorization", `Bearer ${tok}`);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.user.email).toBe("alice@example.com");
  });

  it("TC-003 sign in fails with correct email but wrong password", async () => {
    const app = createApp();
    const pw = "StrongPass!1";
    const wrongPw = "WrongPass!9";

    const signupResponse = await request(app).post("/auth/signup").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(signupResponse.status).toBe(201);

    const signinResponse = await request(app).post("/auth/signin").send({
      email: "alice@example.com",
      password: wrongPw,
    });

    expect(signinResponse.status).toBe(401);
    expect(signinResponse.body.message).toBe("invalid email or password");
    expect(signinResponse.body.token).toBeUndefined();
  });

  it("TC-004 sign in fails with an unknown email", async () => {
    const app = createApp();

    const signinResponse = await request(app).post("/auth/signin").send({
      email: "carol-unknown@example.com",
      password: "AnyPass!1",
    });

    expect(signinResponse.status).toBe(401);
    expect(signinResponse.body.message).toBe("invalid email or password");
    expect(signinResponse.body.token).toBeUndefined();
  });

  it("TC-005 wrong password and unknown email return identical responses", async () => {
    const app = createApp();
    const pw = "StrongPass!1";

    const signupResponse = await request(app).post("/auth/signup").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(signupResponse.status).toBe(201);

    const attemptA = await request(app).post("/auth/signin").send({
      email: "alice@example.com",
      password: "WrongPass!9",
    });

    const attemptB = await request(app).post("/auth/signin").send({
      email: "carol-unknown@example.com",
      password: "AnyPass!1",
    });

    expect(attemptA.status).toBe(attemptB.status);
    expect(attemptA.body.message).toBe("invalid email or password");
    expect(attemptB.body.message).toBe("invalid email or password");
    expect(attemptA.body.message).toBe(attemptB.body.message);
    expect(attemptA.body.token).toBeUndefined();
    expect(attemptB.body.token).toBeUndefined();
  });
});
