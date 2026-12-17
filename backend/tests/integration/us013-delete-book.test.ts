import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-013 delete a book", () => {
  it("TC-053 Delete a book removes it from the shelf's list", async () => {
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
    const bookId = addBook.body.id;

    const listBefore = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(listBefore.status).toBe(200);
    const bookBefore = listBefore.body.books.find((b: { id: string }) => b.id === bookId);
    expect(bookBefore).toBeTruthy();
    expect(bookBefore.title).toBe("Dune");
    expect(bookBefore.author).toBe("Frank Herbert");

    const deleteBook = await request(app)
      .delete(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`);
    expect(deleteBook.status).toBe(200);
    expect(deleteBook.body.deleted).toBe(true);

    const listAfter = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(listAfter.status).toBe(200);
    const titlesAfter = listAfter.body.books.map((b: { title: string }) => b.title);
    expect(titlesAfter).not.toContain("Dune");
    const bookAfter = listAfter.body.books.find((b: { id: string }) => b.id === bookId);
    expect(bookAfter).toBeUndefined();
  });

  it("TC-054 Cannot delete another user's book", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signupAlice = await request(app).post("/auth/signup").send({
      email: "alice2@example.com",
      password: pw,
    });
    expect(signupAlice.status).toBe(201);

    const signinAlice = await request(app).post("/auth/signin").send({
      email: "alice2@example.com",
      password: pw,
    });
    expect(signinAlice.status).toBe(200);
    expect(signinAlice.body.token).toBeTruthy();
    const tokAlice = signinAlice.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tokAlice}`)
      .send({ name: "Fiction" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const addBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokAlice}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(addBook.status).toBe(201);
    const bookId = addBook.body.id;

    const signupBob = await request(app).post("/auth/signup").send({
      email: "bob2@example.com",
      password: pw,
    });
    expect(signupBob.status).toBe(201);

    const signinBob = await request(app).post("/auth/signin").send({
      email: "bob2@example.com",
      password: pw,
    });
    expect(signinBob.status).toBe(200);
    expect(signinBob.body.token).toBeTruthy();
    const tokBob = signinBob.body.token;

    const deleteAttempt = await request(app)
      .delete(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tokBob}`);
    expect(deleteAttempt.status).toBe(404);

    const listAsAlice = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokAlice}`);
    expect(listAsAlice.status).toBe(200);
    const book = listAsAlice.body.books.find((b: { id: string }) => b.id === bookId);
    expect(book).toBeTruthy();
    expect(book.title).toBe("Dune");
    expect(book.author).toBe("Frank Herbert");
  });

  it("TC-055 Deleting a non-existent book returns not found", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "alice3@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "alice3@example.com",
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
    const bookId = addBook.body.id;

    const deleteAttempt = await request(app)
      .delete(`/books/B-999`)
      .set("Authorization", `Bearer ${tok}`);
    expect(deleteAttempt.status).toBe(404);

    const listAfter = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(listAfter.status).toBe(200);
    expect(listAfter.body.books).toHaveLength(1);
    const book = listAfter.body.books.find((b: { id: string }) => b.id === bookId);
    expect(book).toBeTruthy();
    expect(book.title).toBe("Dune");
    expect(book.author).toBe("Frank Herbert");
  });

  it("TC-057 Deleting a book from a full shelf allows a new book to be added", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";
    const SHELF_BOOK_LIMIT = 20;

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

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Sci-Fi" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const firstBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Foundation", author: "Isaac Asimov" });
    expect(firstBook.status).toBe(201);
    const foundationId = firstBook.body.id;

    for (let i = 1; i <= SHELF_BOOK_LIMIT - 1; i += 1) {
      const fillerBook = await request(app)
        .post(`/shelves/${shelfId}/books`)
        .set("Authorization", `Bearer ${tok}`)
        .send({ title: `Filler Book ${i}`, author: `Filler Author ${i}` });
      expect(fillerBook.status).toBe(201);
    }

    const addWhileFull = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Neuromancer", author: "William Gibson" });
    expect(addWhileFull.status).toBe(409);

    const deleteBook = await request(app)
      .delete(`/books/${foundationId}`)
      .set("Authorization", `Bearer ${tok}`);
    expect(deleteBook.status).toBe(200);
    expect(deleteBook.body.deleted).toBe(true);

    const addAfterDelete = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Neuromancer", author: "William Gibson" });
    expect(addAfterDelete.status).toBe(201);
    expect(addAfterDelete.body.title).toBe("Neuromancer");
    expect(addAfterDelete.body.author).toBe("William Gibson");

    const listAfter = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(listAfter.status).toBe(200);
    const titlesAfter = listAfter.body.books.map((b: { title: string }) => b.title);
    expect(titlesAfter).toContain("Neuromancer");
    expect(titlesAfter).not.toContain("Foundation");
  });
});
