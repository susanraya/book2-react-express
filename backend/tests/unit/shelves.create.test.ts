import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { ShelfIn } from "../../src/api-models.js";
import { db } from "../../src/db.js";
import { users } from "../../src/schema.js";
import { createShelf, ShelfNameTakenError } from "../../src/shelves/service.js";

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

describe("createShelf", () => {
  it("ac016 creates a shelf and returns it", async () => {
    const userId = await makeUser();

    const shelf = await createShelf(userId, { name: "Fiction" });

    expect(shelf.name).toBe("Fiction");
    expect(shelf.id).toBeTruthy();
  }, 20000);

  it("ac017 rejects a second shelf with a name the user already has", async () => {
    const userId = await makeUser();
    await createShelf(userId, { name: "Fiction" });

    await expect(createShelf(userId, { name: "Fiction" })).rejects.toBeInstanceOf(
      ShelfNameTakenError,
    );
  }, 20000);

  it("ac017 allows two different users to each have a shelf named the same", async () => {
    const userA = await makeUser();
    const userB = await makeUser();
    await createShelf(userA, { name: "Fiction" });

    const shelf = await createShelf(userB, { name: "Fiction" });

    expect(shelf.name).toBe("Fiction");
  }, 20000);
});

describe("ShelfIn validation", () => {
  it("ac018 rejects a name longer than 100 characters", () => {
    const parsed = ShelfIn.safeParse({ name: "a".repeat(101) });
    expect(parsed.success).toBe(false);
  });

  it("ac018 accepts a name of exactly 100 characters", () => {
    const parsed = ShelfIn.safeParse({ name: "a".repeat(100) });
    expect(parsed.success).toBe(true);
  });

  it("ac019 rejects an empty name", () => {
    const parsed = ShelfIn.safeParse({ name: "" });
    expect(parsed.success).toBe(false);
  });
});
