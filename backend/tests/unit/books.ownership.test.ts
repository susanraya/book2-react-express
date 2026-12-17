import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { addBook, BookNotFoundError, deleteBook, toggleBookRead } from "../../src/books/service.js";
import { db } from "../../src/db.js";
import { books, users } from "../../src/schema.js";
import { createShelf } from "../../src/shelves/service.js";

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

describe("book ownership", () => {
  it("ac014 rejects toggling another user's book as not found, and leaves it unchanged", async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const shelf = await createShelf(owner, { name: "Fiction" });
    const book = await addBook(owner, shelf.id, { title: "1984", author: "George Orwell" });

    await expect(toggleBookRead(other, book.id)).rejects.toBeInstanceOf(BookNotFoundError);

    const database = await db();
    const [row] = await database
      .select({ read: books.read })
      .from(books)
      .where(eq(books.id, book.id));
    expect(row.read).toBe(false);
  }, 20000);

  it("ac014 rejects deleting another user's book as not found, and keeps it", async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const shelf = await createShelf(owner, { name: "Fiction" });
    const book = await addBook(owner, shelf.id, { title: "1984", author: "George Orwell" });

    await expect(deleteBook(other, book.id)).rejects.toBeInstanceOf(BookNotFoundError);

    const database = await db();
    const rows = await database.select({ id: books.id }).from(books).where(eq(books.id, book.id));
    expect(rows).toHaveLength(1);
  }, 20000);

  it("ac014 rejects an unknown book id as not found", async () => {
    const userId = await makeUser();

    await expect(toggleBookRead(userId, randomUUID())).rejects.toBeInstanceOf(BookNotFoundError);
    await expect(deleteBook(userId, randomUUID())).rejects.toBeInstanceOf(BookNotFoundError);
  }, 20000);

  it("toggles a book's own read status from not-read to read and back", async () => {
    const userId = await makeUser();
    const shelf = await createShelf(userId, { name: "Fiction" });
    const book = await addBook(userId, shelf.id, { title: "Dune", author: "Frank Herbert" });

    const toggled = await toggleBookRead(userId, book.id);
    expect(toggled.read).toBe(true);

    const toggledAgain = await toggleBookRead(userId, book.id);
    expect(toggledAgain.read).toBe(false);
  }, 20000);

  it("deletes a book the user owns", async () => {
    const userId = await makeUser();
    const shelf = await createShelf(userId, { name: "Fiction" });
    const book = await addBook(userId, shelf.id, { title: "Dune", author: "Frank Herbert" });

    const result = await deleteBook(userId, book.id);
    expect(result.deleted).toBe(true);

    const database = await db();
    const rows = await database.select({ id: books.id }).from(books).where(eq(books.id, book.id));
    expect(rows).toEqual([]);
  }, 20000);
});
