import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { addBook, listBooks } from "../../src/books/service.js";
import { db } from "../../src/db.js";
import { books, shelves, users } from "../../src/schema.js";
import {
  createShelf,
  deleteShelf,
  listShelves,
  ShelfNotFoundError,
} from "../../src/shelves/service.js";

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

describe("shelf ownership", () => {
  it("ac013 rejects viewing another user's shelf's books as not found", async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const shelf = await createShelf(owner, { name: "Fiction" });

    await expect(listBooks(other, shelf.id)).rejects.toBeInstanceOf(ShelfNotFoundError);
  }, 20000);

  it("ac013 rejects adding a book to another user's shelf as not found, and adds no book", async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const shelf = await createShelf(owner, { name: "Fiction" });

    await expect(
      addBook(other, shelf.id, { title: "Brave New World", author: "Aldous Huxley" }),
    ).rejects.toBeInstanceOf(ShelfNotFoundError);

    const database = await db();
    const rows = await database
      .select({ id: books.id })
      .from(books)
      .where(eq(books.shelfId, shelf.id));
    expect(rows).toEqual([]);
  }, 20000);

  it("ac013 rejects deleting another user's shelf as not found, and keeps it unchanged", async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const shelf = await createShelf(owner, { name: "Fiction" });

    await expect(deleteShelf(other, shelf.id)).rejects.toBeInstanceOf(ShelfNotFoundError);

    const database = await db();
    const rows = await database
      .select({ id: shelves.id, name: shelves.name })
      .from(shelves)
      .where(eq(shelves.id, shelf.id));
    expect(rows).toEqual([{ id: shelf.id, name: "Fiction" }]);
  }, 20000);

  it("ac015 lists only the signed-in user's own shelves", async () => {
    const alice = await makeUser();
    const bob = await makeUser();
    await createShelf(alice, { name: "Fiction" });
    await createShelf(alice, { name: "Travel" });
    await createShelf(bob, { name: "History" });

    const result = await listShelves(alice);

    expect(result.shelves.map((shelf) => shelf.name).sort()).toEqual(["Fiction", "Travel"]);
  }, 20000);
});
