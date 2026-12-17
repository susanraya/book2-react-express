import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-006 see and change only my own data", () => {
  it("TC-085 Attempts to view, add to, or delete another user's shelf return not found and change nothing", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signupBob = await request(app).post("/auth/signup").send({
      email: "bob@example.com",
      password: pw,
    });
    expect(signupBob.status).toBe(201);

    const signinBob = await request(app).post("/auth/signin").send({
      email: "bob@example.com",
      password: pw,
    });
    expect(signinBob.status).toBe(200);
    const tokBob = signinBob.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tokBob}`)
      .send({ name: "Fiction" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const signupAlice = await request(app).post("/auth/signup").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(signupAlice.status).toBe(201);

    const signinAlice = await request(app).post("/auth/signin").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(signinAlice.status).toBe(200);
    const tokAlice = signinAlice.body.token;

    const viewAttempt = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokAlice}`);
    expect(viewAttempt.status).toBe(404);

    const addAttempt = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokAlice}`)
      .send({ title: "Brave New World", author: "Aldous Huxley" });
    expect(addAttempt.status).toBe(404);

    const deleteAttempt = await request(app)
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tokAlice}`);
    expect(deleteAttempt.status).toBe(404);

    const listBob = await request(app).get("/shelves").set("Authorization", `Bearer ${tokBob}`);
    expect(listBob.status).toBe(200);
    const namesBob = listBob.body.shelves.map((shelf: { name: string }) => shelf.name);
    expect(namesBob).toContain("Fiction");

    const booksBob = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokBob}`);
    expect(booksBob.status).toBe(200);
    expect(booksBob.body.books).toHaveLength(0);
  });

  it("TC-087 Attempts to toggle or delete another user's book return not found and change nothing", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signupBob = await request(app).post("/auth/signup").send({
      email: "bob@example.com",
      password: pw,
    });
    expect(signupBob.status).toBe(201);

    const signinBob = await request(app).post("/auth/signin").send({
      email: "bob@example.com",
      password: pw,
    });
    expect(signinBob.status).toBe(200);
    const tokBob = signinBob.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tokBob}`)
      .send({ name: "Fiction" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const createBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokBob}`)
      .send({ title: "1984", author: "George Orwell" });
    expect(createBook.status).toBe(201);
    const bookId = createBook.body.id;

    const signupAlice = await request(app).post("/auth/signup").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(signupAlice.status).toBe(201);

    const signinAlice = await request(app).post("/auth/signin").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(signinAlice.status).toBe(200);
    const tokAlice = signinAlice.body.token;

    const toggleAttempt = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tokAlice}`);
    expect(toggleAttempt.status).toBe(404);

    const deleteAttempt = await request(app)
      .delete(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tokAlice}`);
    expect(deleteAttempt.status).toBe(404);

    const booksBob = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokBob}`);
    expect(booksBob.status).toBe(200);
    const book = booksBob.body.books.find((b: { id: string }) => b.id === bookId);
    expect(book).toBeTruthy();
    expect(book.title).toBe("1984");
    expect(book.author).toBe("George Orwell");
    expect(book.read).toBe(false);
  });

  it("TC-089 Listing shelves returns only the signed-in user's own shelves", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signupAlice = await request(app).post("/auth/signup").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(signupAlice.status).toBe(201);

    const signinAlice = await request(app).post("/auth/signin").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(signinAlice.status).toBe(200);
    const tokAlice = signinAlice.body.token;

    const shelfA1 = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tokAlice}`)
      .send({ name: "Fiction" });
    expect(shelfA1.status).toBe(201);

    const shelfA2 = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tokAlice}`)
      .send({ name: "Travel" });
    expect(shelfA2.status).toBe(201);

    const signupBob = await request(app).post("/auth/signup").send({
      email: "bob@example.com",
      password: pw,
    });
    expect(signupBob.status).toBe(201);

    const signinBob = await request(app).post("/auth/signin").send({
      email: "bob@example.com",
      password: pw,
    });
    expect(signinBob.status).toBe(200);
    const tokBob = signinBob.body.token;

    const shelfB1 = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tokBob}`)
      .send({ name: "History" });
    expect(shelfB1.status).toBe(201);

    const listAlice = await request(app).get("/shelves").set("Authorization", `Bearer ${tokAlice}`);
    expect(listAlice.status).toBe(200);
    const namesAlice = listAlice.body.shelves.map((shelf: { name: string }) => shelf.name);
    expect(namesAlice).toHaveLength(2);
    expect(namesAlice).toContain("Fiction");
    expect(namesAlice).toContain("Travel");
    expect(namesAlice).not.toContain("History");
  });
});
