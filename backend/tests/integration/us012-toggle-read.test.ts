import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-012 toggle a book between read and not-read", () => {
  it("TC-048 Toggle a not-read book to read", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fiction" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const addBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(addBook.status).toBe(201);
    expect(addBook.body.read).toBe(false);
    const bookId = addBook.body.id;

    const toggle = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send();

    expect(toggle.status).toBe(200);
    expect(toggle.body.read).toBe(true);

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(listBooks.status).toBe(200);
    const book = listBooks.body.books.find((b: { id: string }) => b.id === bookId);
    expect(book).toBeTruthy();
    expect(book.read).toBe(true);
  });

  it("TC-050 Cannot toggle another user's book", async () => {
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
    expect(signinBob.body.token).toBeTruthy();
    const tokBob = signinBob.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tokBob}`)
      .send({ name: "Bob's Shelf" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const addBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokBob}`)
      .send({ title: "Moby Dick", author: "Herman Melville" });
    expect(addBook.status).toBe(201);
    expect(addBook.body.read).toBe(false);
    const bookId = addBook.body.id;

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
    expect(signinAlice.body.token).toBeTruthy();
    const tokAlice = signinAlice.body.token;

    const toggle = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tokAlice}`)
      .send();

    expect(toggle.status).toBe(404);

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokBob}`);
    expect(listBooks.status).toBe(200);
    const book = listBooks.body.books.find((b: { id: string }) => b.id === bookId);
    expect(book).toBeTruthy();
    expect(book.read).toBe(false);
  });

  it("TC-051 Toggle a read book to not-read", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "alice2@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "alice2@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fiction" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const addBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Pride and Prejudice", author: "Jane Austen" });
    expect(addBook.status).toBe(201);
    expect(addBook.body.read).toBe(false);
    const bookId = addBook.body.id;

    const markRead = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send();
    expect(markRead.status).toBe(200);
    expect(markRead.body.read).toBe(true);

    const toggle = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send();

    expect(toggle.status).toBe(200);
    expect(toggle.body.read).toBe(false);

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(listBooks.status).toBe(200);
    const book = listBooks.body.books.find((b: { id: string }) => b.id === bookId);
    expect(book).toBeTruthy();
    expect(book.read).toBe(false);
  });
});
