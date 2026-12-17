import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-003 sign out", () => {
  it("TC-008 sign out revokes the session token", async () => {
    const app = createApp();
    const pw = "Passw0rd!";

    const signup = await request(app).post("/auth/signup").send({
      email: "dana@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "dana@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const signout = await request(app).post("/auth/signout").set("Authorization", `Bearer ${tok}`);
    expect(signout.status).toBe(200);

    const meResponse = await request(app).get("/auth/me").set("Authorization", `Bearer ${tok}`);
    expect(meResponse.status).toBe(401);
  });

  it("TC-010 signing out twice with the same token fails on the second attempt", async () => {
    const app = createApp();
    const pw = "Passw0rd!";

    const signup = await request(app).post("/auth/signup").send({
      email: "grace@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "grace@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const firstSignout = await request(app)
      .post("/auth/signout")
      .set("Authorization", `Bearer ${tok}`);
    expect(firstSignout.status).toBe(200);

    const secondSignout = await request(app)
      .post("/auth/signout")
      .set("Authorization", `Bearer ${tok}`);
    expect(secondSignout.status).toBe(401);
  });

  it("TC-011 shelves endpoint rejects access after sign out", async () => {
    const app = createApp();
    const pw = "Passw0rd!";

    const signup = await request(app).post("/auth/signup").send({
      email: "frank@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "frank@example.com",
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
  });

  it("TC-013 books endpoint rejects access after sign out", async () => {
    const app = createApp();
    const pw = "Passw0rd!";

    const signup = await request(app).post("/auth/signup").send({
      email: "holly@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "holly@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fantasy" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id ?? createShelf.body.shelfId;
    expect(shelfId).toBeTruthy();

    const signout = await request(app).post("/auth/signout").set("Authorization", `Bearer ${tok}`);
    expect(signout.status).toBe(200);

    const booksResponse = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(booksResponse.status).toBe(401);
  });
});
