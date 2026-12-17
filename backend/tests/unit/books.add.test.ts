import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { BookIn } from "../../src/api-models.js";
import { addBook, ShelfFullError } from "../../src/books/service.js";
import { db } from "../../src/db.js";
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

describe("addBook", () => {
  it("ac024 adds a book to a shelf below its limit, marked not-read", async () => {
    const userId = await makeUser();
    const shelf = await createShelf(userId, { name: "Fiction" });

    const book = await addBook(userId, shelf.id, { title: "Dune", author: "Frank Herbert" });

    expect(book.title).toBe("Dune");
    expect(book.author).toBe("Frank Herbert");
    expect(book.read).toBe(false);
    expect(book.id).toBeTruthy();
  }, 20000);

  it("ac024 rejects adding a book to a shelf owned by another user as not found", async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const shelf = await createShelf(owner, { name: "Frank's Shelf" });

    await expect(
      addBook(other, shelf.id, { title: "Unauthorized Book", author: "Nobody" }),
    ).rejects.toBeInstanceOf(ShelfNotFoundError);
  }, 20000);

  it("ac024 rejects adding a book to an unknown shelf id as not found", async () => {
    const userId = await makeUser();

    await expect(
      addBook(userId, randomUUID(), { title: "Dune", author: "Frank Herbert" }),
    ).rejects.toBeInstanceOf(ShelfNotFoundError);
  }, 20000);

  it("ac026 rejects adding a book once the shelf holds MAX_BOOKS_PER_SHELF books", async () => {
    const userId = await makeUser();
    const shelf = await createShelf(userId, { name: "Full Shelf" });

    for (let i = 1; i <= 50; i += 1) {
      await addBook(userId, shelf.id, { title: `Book ${i}`, author: `Author ${i}` });
    }

    await expect(
      addBook(userId, shelf.id, { title: "One More Book", author: "Extra Author" }),
    ).rejects.toBeInstanceOf(ShelfFullError);
  }, 20000);
});

describe("BookIn validation", () => {
  it("ac025 rejects a missing title", () => {
    const parsed = BookIn.safeParse({ title: "", author: "Mark Twain" });
    expect(parsed.success).toBe(false);
  });

  it("ac025 rejects a missing author", () => {
    const parsed = BookIn.safeParse({ title: "Moby Dick", author: "" });
    expect(parsed.success).toBe(false);
  });
});
