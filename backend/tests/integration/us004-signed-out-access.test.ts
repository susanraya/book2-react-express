import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-004 signed-out visitors see only the sign-in page", () => {
  it("TC-015 list shelves blocked without a session", async () => {
    const app = createApp();

    const response = await request(app).get("/shelves");

    expect(response.status).toBe(401);
    const bodyAsText = JSON.stringify(response.body);
    expect(bodyAsText).not.toMatch(/shelf/i);
  });

  it("TC-016 list books on a shelf blocked without a session", async () => {
    const app = createApp();

    // A shelf exists for some other, signed-in user.
    const pw = "OwnerPass!1";
    const signup = await request(app).post("/auth/signup").send({
      email: "shelf-owner@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);
    const ownerTok = signup.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${ownerTok}`)
      .send({ name: "shelf-001" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id ?? createShelf.body.shelfId;
    expect(shelfId).toBeTruthy();

    const response = await request(app).get(`/shelves/${shelfId}/books`);

    expect(response.status).toBe(401);
    const bodyAsText = JSON.stringify(response.body);
    expect(bodyAsText).not.toMatch(/title|author|read/i);
  });

  it("TC-017 creating a shelf blocked without a session", async () => {
    const app = createApp();

    const response = await request(app).post("/shelves").send({ name: "My Shelf" });

    expect(response.status).toBe(401);
    const bodyAsText = JSON.stringify(response.body);
    expect(bodyAsText).not.toContain("My Shelf");

    // Confirm the shelf was not created for anyone: a freshly signed-up user sees no such shelf.
    const pw = "CheckerPass!1";
    const signup = await request(app).post("/auth/signup").send({
      email: "checker@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);
    const tok = signup.body.token;

    const listResponse = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(JSON.stringify(listResponse.body)).not.toContain("My Shelf");
  });

  it("TC-018 shelf data blocked with an invalid session token", async () => {
    const app = createApp();

    const response = await request(app)
      .get("/shelves")
      .set("Authorization", "Bearer expired-token-abc123");

    expect(response.status).toBe(401);
    const bodyAsText = JSON.stringify(response.body);
    expect(bodyAsText).not.toMatch(/shelf/i);
  });

  it("TC-021 adding a book blocked without a session", async () => {
    const app = createApp();

    // A shelf exists for some other, signed-in user.
    const pw = "OwnerPass!2";
    const signup = await request(app).post("/auth/signup").send({
      email: "shelf-owner-2@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);
    const ownerTok = signup.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${ownerTok}`)
      .send({ name: "shelf-001" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id ?? createShelf.body.shelfId;
    expect(shelfId).toBeTruthy();

    const response = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .send({ title: "Dune", author: "Frank Herbert" });

    expect(response.status).toBe(401);
    const bodyAsText = JSON.stringify(response.body);
    expect(bodyAsText).not.toContain("Dune");

    // Confirm no book was created on the shelf: its owner still sees no such book.
    const booksResponse = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${ownerTok}`);
    expect(JSON.stringify(booksResponse.body)).not.toContain("Dune");
  });

  it("TC-022 no signed-in user reported without a session", async () => {
    const app = createApp();

    const response = await request(app).get("/auth/me");

    expect(response.status).toBe(401);
  });
});
