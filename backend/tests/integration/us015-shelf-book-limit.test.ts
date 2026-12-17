import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-015 configurable per-shelf book limit", () => {
  beforeEach(() => {
    delete process.env.MAX_BOOKS_PER_SHELF;
  });

  afterEach(() => {
    delete process.env.MAX_BOOKS_PER_SHELF;
  });

  it("TC-076 add 50th book reaches default limit without rejection", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "maria@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "maria@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Classics" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    for (let i = 0; i < 49; i += 1) {
      const addExisting = await request(app)
        .post(`/shelves/${shelfId}/books`)
        .set("Authorization", `Bearer ${tok}`)
        .send({ title: `Existing Book ${i}`, author: `Author ${i}` });
      expect(addExisting.status).toBe(201);
    }

    const add50th = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Great Gatsby", author: "F. Scott Fitzgerald" });

    expect(add50th.status).toBe(201);
    expect(add50th.body.title).toBe("The Great Gatsby");

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(listBooks.status).toBe(200);
    expect(listBooks.body.books).toHaveLength(50);
  }, 20000);

  it("TC-077 51st book rejected once default limit of 50 is reached", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "maria@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "maria@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Classics" });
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
      .send({ title: "Moby Dick", author: "Herman Melville" });

    expect(rejected.status).toBe(400);
    expect(rejected.body.message).toMatch(/full/i);

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(listBooks.status).toBe(200);
    expect(listBooks.body.books).toHaveLength(50);
  }, 20000);

  it("TC-079 add book up to configured limit succeeds", async () => {
    process.env.MAX_BOOKS_PER_SHELF = "3";
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "tom@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "tom@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "SciFi" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    for (let i = 0; i < 2; i += 1) {
      const addExisting = await request(app)
        .post(`/shelves/${shelfId}/books`)
        .set("Authorization", `Bearer ${tok}`)
        .send({ title: `Existing Book ${i}`, author: `Author ${i}` });
      expect(addExisting.status).toBe(201);
    }

    const add3rd = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });

    expect(add3rd.status).toBe(201);
    expect(add3rd.body.title).toBe("Dune");

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(listBooks.status).toBe(200);
    expect(listBooks.body.books).toHaveLength(3);
  }, 20000);

  it("TC-080 book rejected once configured limit is reached", async () => {
    process.env.MAX_BOOKS_PER_SHELF = "3";
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "tom@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "tom@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "SciFi" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    for (let i = 0; i < 3; i += 1) {
      const addExisting = await request(app)
        .post(`/shelves/${shelfId}/books`)
        .set("Authorization", `Bearer ${tok}`)
        .send({ title: `Existing Book ${i}`, author: `Author ${i}` });
      expect(addExisting.status).toBe(201);
    }

    const rejected = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Foundation", author: "Isaac Asimov" });

    expect(rejected.status).toBe(400);
    expect(rejected.body.message).toMatch(/full/i);

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(listBooks.status).toBe(200);
    expect(listBooks.body.books).toHaveLength(3);
  }, 20000);
});
