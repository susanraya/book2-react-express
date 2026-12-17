import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { addBook, listBooks } from "../../src/books/service.js";
import { db } from "../../src/db.js";
import { books } from "../../src/schema.js";
import { eq } from "drizzle-orm";
import { users } from "../../src/schema.js";
import { createShelf, ShelfNotFoundError } from "../../src/shelves/service.js";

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

async function markRead(bookId: string): Promise<void> {
  const database = await db();
  await database.update(books).set({ read: true }).where(eq(books.id, bookId));
}

describe("listBooks", () => {
  it("ac027 lists a shelf's books newest-added first, each with title, author and read status", async () => {
    const userId = await makeUser();
    const shelf = await createShelf(userId, { name: "Fiction" });

    await addBook(userId, shelf.id, { title: "The Hobbit", author: "J.R.R. Tolkien" });
    const dune = await addBook(userId, shelf.id, { title: "Dune", author: "Frank Herbert" });
    await addBook(userId, shelf.id, { title: "Neuromancer", author: "William Gibson" });

    await markRead(dune.id);

    const result = await listBooks(userId, shelf.id);

    expect(result.books.map((book) => book.title)).toEqual(["Neuromancer", "Dune", "The Hobbit"]);
    expect(result.books.map((book) => book.read)).toEqual([false, true, false]);
    expect(result.books[1]).toMatchObject({ title: "Dune", author: "Frank Herbert", read: true });
  }, 20000);

  it("ac028 returns an empty list for a shelf with no books", async () => {
    const userId = await makeUser();
    const shelf = await createShelf(userId, { name: "Poetry" });

    const result = await listBooks(userId, shelf.id);

    expect(result.books).toEqual([]);
  }, 20000);

  it("ac027 rejects listing books on a shelf owned by another user as not found", async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const shelf = await createShelf(owner, { name: "Fiction" });
    await addBook(owner, shelf.id, { title: "Dune", author: "Frank Herbert" });

    await expect(listBooks(other, shelf.id)).rejects.toBeInstanceOf(ShelfNotFoundError);
  }, 20000);

  it("ac027 rejects listing books on an unknown shelf id as not found", async () => {
    const userId = await makeUser();

    await expect(listBooks(userId, randomUUID())).rejects.toBeInstanceOf(ShelfNotFoundError);
  }, 20000);
});
