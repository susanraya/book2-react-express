import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

const PAYMENT_PATTERN = /payment|billing|subscription|subscribe|upgrade|plan|upsell/i;

describe("US-016 free app with no payment features", () => {
  it("TC-072 Core account and library actions complete with no payment step", async () => {
    const app = createApp();
    const pw = "Passw0rd!";

    const signup = await request(app).post("/auth/signup").send({
      email: "dana@example.com",
      password: pw,
    });

    expect(signup.status).toBe(201);
    expect(signup.body.token).toBeTruthy();
    const signupBodyAsText = JSON.stringify(signup.body);
    expect(signupBodyAsText).not.toMatch(PAYMENT_PATTERN);

    const tok = signup.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Classics" });

    expect(createShelf.status).toBe(201);
    expect(JSON.stringify(createShelf.body)).not.toMatch(PAYMENT_PATTERN);
    const shelfId = createShelf.body.id;

    const addBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Moby Dick", author: "Herman Melville" });

    expect(addBook.status).toBe(201);
    expect(JSON.stringify(addBook.body)).not.toMatch(PAYMENT_PATTERN);

    const me = await request(app).get("/auth/me").set("Authorization", `Bearer ${tok}`);

    expect(me.status).toBe(200);
    expect(me.body.user).toBeTruthy();
    expect(me.body.user.email).toBe("dana@example.com");
    expect(JSON.stringify(me.body)).not.toMatch(PAYMENT_PATTERN);
  });

  it("TC-073 Reaching the shelf book limit reports fullness, not a payment upsell", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "erin@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "erin@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Overflow" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    for (let i = 0; i < 50; i += 1) {
      const addExisting = await request(app)
        .post(`/shelves/${shelfId}/books`)
        .set("Authorization", `Bearer ${tok}`)
        .send({ title: `Existing Book ${i}`, author: `Author ${i}` });
      expect(addExisting.status).toBe(201);
    }

    const rejected = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "One Too Many", author: "Test Author" });

    expect(rejected.status).toBe(400);
    expect(rejected.body.message).toMatch(/full/i);
    expect(JSON.stringify(rejected.body)).not.toMatch(PAYMENT_PATTERN);

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(listBooks.status).toBe(200);
    expect(listBooks.body.books).toHaveLength(50);
  }, 20000);
});
