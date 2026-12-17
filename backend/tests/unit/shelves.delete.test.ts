import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { db } from "../../src/db.js";
import { books, shelves, users } from "../../src/schema.js";
import { createShelf, deleteShelf, ShelfNotFoundError } from "../../src/shelves/service.js";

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

async function addBook(shelfId: string, title: string, author: string): Promise<string> {
  const database = await db();
  const id = randomUUID();
  await database.insert(books).values({ id, shelfId, title, author, read: false });
  return id;
}

describe("deleteShelf", () => {
  it("ac022 deletes a shelf and cascade-deletes its books", async () => {
    const userId = await makeUser();
    const shelf = await createShelf(userId, { name: "Fiction" });
    await addBook(shelf.id, "Dune", "Frank Herbert");
    await addBook(shelf.id, "1984", "George Orwell");

    const result = await deleteShelf(userId, shelf.id);

    expect(result.deleted).toBe(true);

    const database = await db();
    const remainingShelves = await database
      .select({ id: shelves.id })
      .from(shelves)
      .where(eq(shelves.id, shelf.id));
    const remainingBooks = await database
      .select({ id: books.id })
      .from(books)
      .where(eq(books.shelfId, shelf.id));
    expect(remainingShelves).toEqual([]);
    expect(remainingBooks).toEqual([]);
  }, 20000);

  it("ac023 deletes an empty shelf", async () => {
    const userId = await makeUser();
    const shelf = await createShelf(userId, { name: "Wishlist" });

    const result = await deleteShelf(userId, shelf.id);

    expect(result.deleted).toBe(true);
  }, 20000);

  it("ac022 rejects deleting another user's shelf as not found", async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const shelf = await createShelf(owner, { name: "Carol's Shelf" });

    await expect(deleteShelf(other, shelf.id)).rejects.toBeInstanceOf(ShelfNotFoundError);

    const database = await db();
    const stillThere = await database
      .select({ id: shelves.id })
      .from(shelves)
      .where(eq(shelves.id, shelf.id));
    expect(stillThere).toHaveLength(1);
  }, 20000);

  it("ac022 rejects deleting an unknown shelf id as not found", async () => {
    const userId = await makeUser();

    await expect(deleteShelf(userId, randomUUID())).rejects.toBeInstanceOf(ShelfNotFoundError);
  }, 20000);
});
