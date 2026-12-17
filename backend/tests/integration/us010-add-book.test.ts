import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-010 add a book to a shelf", () => {
  it("TC-064 Add a book to a shelf below its limit", async () => {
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
    expect(addBook.body.title).toBe("Dune");
    expect(addBook.body.author).toBe("Frank Herbert");
    expect(addBook.body.read).toBe(false);

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(listBooks.status).toBe(200);
    const book = listBooks.body.books.find(
      (b: { title: string; author: string }) => b.title === "Dune" && b.author === "Frank Herbert",
    );
    expect(book).toBeTruthy();
    expect(book.read).toBe(false);
  });

  it("TC-066 Reject adding a book to a shelf owned by another user", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signupFrank = await request(app).post("/auth/signup").send({
      email: "frank@example.com",
      password: pw,
    });
    expect(signupFrank.status).toBe(201);

    const signinFrank = await request(app).post("/auth/signin").send({
      email: "frank@example.com",
      password: pw,
    });
    expect(signinFrank.status).toBe(200);
    expect(signinFrank.body.token).toBeTruthy();
    const tokFrank = signinFrank.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tokFrank}`)
      .send({ name: "Frank's Shelf" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const signupEve = await request(app).post("/auth/signup").send({
      email: "eve@example.com",
      password: pw,
    });
    expect(signupEve.status).toBe(201);

    const signinEve = await request(app).post("/auth/signin").send({
      email: "eve@example.com",
      password: pw,
    });
    expect(signinEve.status).toBe(200);
    expect(signinEve.body.token).toBeTruthy();
    const tokEve = signinEve.body.token;

    const addBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokEve}`)
      .send({ title: "Unauthorized Book", author: "Nobody" });

    expect(addBook.status).toBe(404);

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokFrank}`);
    expect(listBooks.status).toBe(200);
    const titles = listBooks.body.books.map((b: { title: string }) => b.title);
    expect(titles).not.toContain("Unauthorized Book");
  });

  it("TC-067 Reject adding a book with missing title", async () => {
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
      .send({ title: "", author: "Mark Twain" });

    expect(addBook.status).toBe(400);
    expect(addBook.body.message).toMatch(/title/i);
    expect(addBook.body.message).toMatch(/author/i);

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(listBooks.status).toBe(200);
    const authors = listBooks.body.books.map((b: { author: string }) => b.author);
    expect(authors).not.toContain("Mark Twain");
  });

  it("TC-068 Reject adding a book with missing author", async () => {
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
      .send({ title: "Moby Dick", author: "" });

    expect(addBook.status).toBe(400);
    expect(addBook.body.message).toMatch(/title/i);
    expect(addBook.body.message).toMatch(/author/i);

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(listBooks.status).toBe(200);
    const titles = listBooks.body.books.map((b: { title: string }) => b.title);
    expect(titles).not.toContain("Moby Dick");
  });

  it("TC-070 Reject adding a book when the shelf is full", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";
    const MAX_BOOKS_PER_SHELF = 50;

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
      .send({ name: "Full Shelf" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    for (let i = 1; i <= MAX_BOOKS_PER_SHELF; i += 1) {
      const addBook = await request(app)
        .post(`/shelves/${shelfId}/books`)
        .set("Authorization", `Bearer ${tok}`)
        .send({ title: `Book ${i}`, author: `Author ${i}` });
      expect(addBook.status).toBe(201);
    }

    const addExtraBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "One More Book", author: "Extra Author" });

    expect(addExtraBook.status).toBe(409);
    expect(addExtraBook.body.message).toMatch(/full/i);

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(listBooks.status).toBe(200);
    expect(listBooks.body.books).toHaveLength(MAX_BOOKS_PER_SHELF);
    const titles = listBooks.body.books.map((b: { title: string }) => b.title);
    expect(titles).not.toContain("One More Book");
    for (let i = 1; i <= MAX_BOOKS_PER_SHELF; i += 1) {
      expect(titles).toContain(`Book ${i}`);
    }
  });
});
