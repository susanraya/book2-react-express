import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-011 view books on a shelf newest-first", () => {
  it("TC-059 Books on a shelf list newest-first with read status", async () => {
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

    const hobbit = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobbit", author: "J.R.R. Tolkien" });
    expect(hobbit.status).toBe(201);
    expect(hobbit.body.read).toBe(false);

    const dune = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(dune.status).toBe(201);
    expect(dune.body.read).toBe(false);

    const neuromancer = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Neuromancer", author: "William Gibson" });
    expect(neuromancer.status).toBe(201);
    expect(neuromancer.body.read).toBe(false);

    const markDuneRead = await request(app)
      .patch(`/books/${dune.body.id}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ read: true });
    expect(markDuneRead.status).toBe(200);
    expect(markDuneRead.body.read).toBe(true);

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(listBooks.status).toBe(200);
    expect(listBooks.body.books).toHaveLength(3);
    expect(listBooks.body.books.map((b: { title: string }) => b.title)).toEqual([
      "Neuromancer",
      "Dune",
      "The Hobbit",
    ]);

    const [first, second, third] = listBooks.body.books;
    expect(first.title).toBe("Neuromancer");
    expect(first.author).toBe("William Gibson");
    expect(first.read).toBe(false);

    expect(second.title).toBe("Dune");
    expect(second.author).toBe("Frank Herbert");
    expect(second.read).toBe(true);

    expect(third.title).toBe("The Hobbit");
    expect(third.author).toBe("J.R.R. Tolkien");
    expect(third.read).toBe(false);
  });

  it("TC-061 Another user's shelf books are not accessible", async () => {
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
      .send({ title: "The Hobbit", author: "J.R.R. Tolkien" });
    expect(addBook.status).toBe(201);

    const signupCarol = await request(app).post("/auth/signup").send({
      email: "carol@example.com",
      password: pw,
    });
    expect(signupCarol.status).toBe(201);

    const signinCarol = await request(app).post("/auth/signin").send({
      email: "carol@example.com",
      password: pw,
    });
    expect(signinCarol.status).toBe(200);
    expect(signinCarol.body.token).toBeTruthy();
    const tokCarol = signinCarol.body.token;

    const listBooksAsCarol = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokCarol}`);

    expect(listBooksAsCarol.status).toBe(404);
    expect(listBooksAsCarol.body.books).toBeUndefined();

    const listBooksAsAlice = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tokAlice}`);
    expect(listBooksAsAlice.status).toBe(200);
    expect(listBooksAsAlice.body.books).toHaveLength(1);
    expect(listBooksAsAlice.body.books[0].title).toBe("The Hobbit");
  });

  it("TC-062 Empty shelf returns no books", async () => {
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
      .send({ name: "Poetry" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const listBooks = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(listBooks.status).toBe(200);
    expect(listBooks.body.books).toHaveLength(0);
  });
});
