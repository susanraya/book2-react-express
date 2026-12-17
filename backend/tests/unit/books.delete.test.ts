import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { addBook, BookNotFoundError, deleteBook, listBooks } from "../../src/books/service.js";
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

describe("deleteBook", () => {
  it("ac031 deletes a book so it no longer appears in the shelf's list", async () => {
    const userId = await makeUser();
    const shelf = await createShelf(userId, { name: "Fiction" });
    const book = await addBook(userId, shelf.id, { title: "Dune", author: "Frank Herbert" });

    const result = await deleteBook(userId, book.id);

    expect(result.deleted).toBe(true);

    const database = await db();
    const remaining = await database
      .select({ id: books.id })
      .from(books)
      .where(eq(books.id, book.id));
    expect(remaining).toEqual([]);

    const list = await listBooks(userId, shelf.id);
    expect(list.books).toEqual([]);
  }, 20000);

  it("ac031 rejects deleting another user's book as not found", async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const shelf = await createShelf(owner, { name: "Fiction" });
    const book = await addBook(owner, shelf.id, { title: "Dune", author: "Frank Herbert" });

    await expect(deleteBook(other, book.id)).rejects.toBeInstanceOf(BookNotFoundError);

    const list = await listBooks(owner, shelf.id);
    expect(list.books).toHaveLength(1);
  }, 20000);

  it("ac031 rejects deleting an unknown book id as not found", async () => {
    const userId = await makeUser();

    await expect(deleteBook(userId, randomUUID())).rejects.toBeInstanceOf(BookNotFoundError);
  }, 20000);

  it("ac032 frees shelf capacity so a new book can be added after deletion", async () => {
    const userId = await makeUser();
    const shelf = await createShelf(userId, { name: "Sci-Fi" });

    process.env.MAX_BOOKS_PER_SHELF = "2";
    try {
      const first = await addBook(userId, shelf.id, {
        title: "Foundation",
        author: "Isaac Asimov",
      });
      await addBook(userId, shelf.id, { title: "Filler", author: "Filler Author" });

      await expect(
        addBook(userId, shelf.id, { title: "Neuromancer", author: "William Gibson" }),
      ).rejects.toThrow();

      await deleteBook(userId, first.id);

      const created = await addBook(userId, shelf.id, {
        title: "Neuromancer",
        author: "William Gibson",
      });
      expect(created.title).toBe("Neuromancer");

      const list = await listBooks(userId, shelf.id);
      expect(list.books.map((b) => b.title)).toContain("Neuromancer");
      expect(list.books.map((b) => b.title)).not.toContain("Foundation");
    } finally {
      delete process.env.MAX_BOOKS_PER_SHELF;
    }
  }, 20000);
});
