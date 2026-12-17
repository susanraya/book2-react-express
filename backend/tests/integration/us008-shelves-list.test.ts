import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-008 view my shelves", () => {
  it("TC-031 list shelves for a user who owns several", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "luis@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "luis@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const fantasy = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fantasy" });
    expect(fantasy.status).toBe(201);
    expect(fantasy.body.name).toBe("Fantasy");

    const sciFi = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Sci-Fi" });
    expect(sciFi.status).toBe(201);
    expect(sciFi.body.name).toBe("Sci-Fi");

    const classics = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Classics" });
    expect(classics.status).toBe(201);
    expect(classics.body.name).toBe("Classics");

    const listShelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);

    expect(listShelves.status).toBe(200);
    const shelfNames = listShelves.body.shelves.map((shelf: { name: string }) => shelf.name);
    expect(shelfNames).toHaveLength(3);
    expect(shelfNames).toContain("Fantasy");
    expect(shelfNames).toContain("Sci-Fi");
    expect(shelfNames).toContain("Classics");
  });

  it("TC-033 list shelves for a user who owns none", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const signup = await request(app).post("/auth/signup").send({
      email: "ana@example.com",
      password: pw,
    });
    expect(signup.status).toBe(201);

    const signin = await request(app).post("/auth/signin").send({
      email: "ana@example.com",
      password: pw,
    });
    expect(signin.status).toBe(200);
    expect(signin.body.token).toBeTruthy();
    const tok = signin.body.token;

    const listShelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);

    expect(listShelves.status).toBe(200);
    expect(listShelves.body.shelves).toHaveLength(0);
  });
});
