import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-014 responsive web access on desktop and mobile", () => {
  it("TC-082 All required actions succeed via the API, as needed by both desktop and mobile layouts", async () => {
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

    // Create
    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Classics" });
    expect(createShelf.status).toBe(201);
    expect(createShelf.body.name).toBe("Classics");
    const shelfId = createShelf.body.id;

    // Add
    const addBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(addBook.status).toBe(201);
    expect(addBook.body.title).toBe("Dune");
    expect(addBook.body.author).toBe("Frank Herbert");
    expect(addBook.body.read).toBe(false);
    const bookId = addBook.body.id;

    // Toggle
    const toggleBook = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ status: "read" });
    expect(toggleBook.status).toBe(200);
    expect(toggleBook.body.read).toBe(true);

    // Delete book
    const deleteBook = await request(app)
      .delete(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`);
    expect(deleteBook.status).toBe(200);
    expect(deleteBook.body.deleted).toBe(true);

    // Delete shelf
    const deleteShelf = await request(app)
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`);
    expect(deleteShelf.status).toBe(200);
    expect(deleteShelf.body.deleted).toBe(true);

    const listShelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(listShelves.status).toBe(200);
    const shelfNames = listShelves.body.shelves.map((shelf: { name: string }) => shelf.name);
    expect(shelfNames).not.toContain("Classics");
  });
});
