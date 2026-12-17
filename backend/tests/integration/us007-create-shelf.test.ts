import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-007 create a shelf", () => {
  it("TC-040 create a shelf with a unique name", async () => {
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
    expect(createShelf.body.name).toBe("Fiction");

    const listShelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);

    expect(listShelves.status).toBe(200);
    const shelfNames = listShelves.body.shelves.map((shelf: { name: string }) => shelf.name);
    expect(shelfNames).toContain("Fiction");
  });

  it("TC-042 reject creating a shelf with a name already in use", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "bob@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "bob@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const firstShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fiction" });
    expect(firstShelf.status).toBe(201);
    expect(firstShelf.body.name).toBe("Fiction");

    const secondShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fiction" });

    expect(secondShelf.status).toBe(409);
    expect(secondShelf.body.message).toBeTruthy();

    const listShelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(listShelves.status).toBe(200);
    const shelfNames = listShelves.body.shelves.map((shelf: { name: string }) => shelf.name);
    expect(shelfNames.filter((name: string) => name === "Fiction")).toHaveLength(1);
  });

  it("TC-044 reject a shelf name longer than 100 characters", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "dave@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "dave@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const longName = "a".repeat(101);

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: longName });

    expect(createShelf.status).toBe(400);
    expect(createShelf.body.message).toMatch(/100/);

    const listShelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(listShelves.status).toBe(200);
    expect(listShelves.body.shelves).toHaveLength(0);
  });

  it("TC-046 reject creating a shelf with an empty name", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "frank@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "frank@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "" });

    expect(createShelf.status).toBe(400);
    expect(createShelf.body.message).toBeTruthy();

    const listShelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(listShelves.status).toBe(200);
    expect(listShelves.body.shelves).toHaveLength(0);
  });
});
