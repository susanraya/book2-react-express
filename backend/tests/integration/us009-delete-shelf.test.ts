import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-009 delete a shelf and its books", () => {
  it("TC-035 Delete a shelf with books cascades and removes it from the list", async () => {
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

    const firstBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(firstBook.status).toBe(201);

    const secondBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "1984", author: "George Orwell" });
    expect(secondBook.status).toBe(201);

    const listBefore = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(listBefore.status).toBe(200);
    const namesBefore = listBefore.body.shelves.map((shelf: { name: string }) => shelf.name);
    expect(namesBefore).toContain("Fiction");

    const deleteShelf = await request(app)
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`);
    expect(deleteShelf.status).toBe(200);
    expect(deleteShelf.body.deleted).toBe(true);

    const listAfter = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(listAfter.status).toBe(200);
    const namesAfter = listAfter.body.shelves.map((shelf: { name: string }) => shelf.name);
    expect(namesAfter).not.toContain("Fiction");

    const booksAfter = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(booksAfter.status).toBe(404);
  });

  it("TC-037 Deleting another user's shelf is rejected as not found", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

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

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tokCarol}`)
      .send({ name: "Carol's Shelf" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const signupDave = await request(app).post("/auth/signup").send({
      email: "dave@example.com",
      password: pw,
    });
    expect(signupDave.status).toBe(201);

    const signinDave = await request(app).post("/auth/signin").send({
      email: "dave@example.com",
      password: pw,
    });
    expect(signinDave.status).toBe(200);
    expect(signinDave.body.token).toBeTruthy();
    const tokDave = signinDave.body.token;

    const deleteAttempt = await request(app)
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tokDave}`);
    expect(deleteAttempt.status).toBe(404);

    const listCarol = await request(app).get("/shelves").set("Authorization", `Bearer ${tokCarol}`);
    expect(listCarol.status).toBe(200);
    const namesCarol = listCarol.body.shelves.map((shelf: { name: string }) => shelf.name);
    expect(namesCarol).toContain("Carol's Shelf");
  });

  it("TC-038 Delete an empty shelf removes it from the list", async () => {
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
      .send({ name: "Wishlist" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const listBefore = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(listBefore.status).toBe(200);
    const namesBefore = listBefore.body.shelves.map((shelf: { name: string }) => shelf.name);
    expect(namesBefore).toContain("Wishlist");

    const deleteShelf = await request(app)
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`);
    expect(deleteShelf.status).toBe(200);
    expect(deleteShelf.body.deleted).toBe(true);

    const listAfter = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(listAfter.status).toBe(200);
    const namesAfter = listAfter.body.shelves.map((shelf: { name: string }) => shelf.name);
    expect(namesAfter).not.toContain("Wishlist");
  });
});
