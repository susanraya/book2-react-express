import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { db } from "../../src/db.js";
import { users } from "../../src/schema.js";
import { createShelf } from "../../src/shelves/service.js";
import { listShelves } from "../../src/shelves/service.js";

async function makeUser(): Promise<string> {
  const database = await db();
  const id = randomUUID();
  await database.insert(users).values({
    id,
    email: `${id}@example.com`,
    passwordHash: "not-a-real-hash",
  });
  return id;
}

describe("listShelves", () => {
  it("ac020 lists a user's shelves by name", async () => {
    const userId = await makeUser();
    await createShelf(userId, { name: "Fantasy" });
    await createShelf(userId, { name: "Sci-Fi" });
    await createShelf(userId, { name: "Classics" });

    const result = await listShelves(userId);

    expect(result.shelves.map((shelf) => shelf.name).sort()).toEqual(
      ["Classics", "Fantasy", "Sci-Fi"].sort(),
    );
  }, 20000);

  it("ac020 never lists another user's shelves", async () => {
    const userA = await makeUser();
    const userB = await makeUser();
    await createShelf(userA, { name: "Fantasy" });
    await createShelf(userB, { name: "Classics" });

    const result = await listShelves(userA);

    expect(result.shelves.map((shelf) => shelf.name)).toEqual(["Fantasy"]);
  }, 20000);

  it("ac021 returns an empty list for a user with no shelves", async () => {
    const userId = await makeUser();

    const result = await listShelves(userId);

    expect(result.shelves).toEqual([]);
  }, 20000);
});
