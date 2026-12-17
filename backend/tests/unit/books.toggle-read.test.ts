import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { addBook, BookNotFoundError, toggleRead } from "../../src/books/service.js";
import { db } from "../../src/db.js";
import { users } from "../../src/schema.js";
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

describe("toggleRead", () => {
  it("ac029 marks a not-read book read and returns the new status", async () => {
    const userId = await makeUser();
    const shelf = await createShelf(userId, { name: "Fiction" });
    const book = await addBook(userId, shelf.id, { title: "Dune", author: "Frank Herbert" });
    expect(book.read).toBe(false);

    const toggled = await toggleRead(userId, book.id);

    expect(toggled.read).toBe(true);
    expect(toggled.id).toBe(book.id);
  }, 20000);

  it("ac030 marks a read book not-read and returns the new status", async () => {
    const userId = await makeUser();
    const shelf = await createShelf(userId, { name: "Fiction" });
    const book = await addBook(userId, shelf.id, {
      title: "Pride and Prejudice",
      author: "Jane Austen",
    });

    const firstToggle = await toggleRead(userId, book.id);
    expect(firstToggle.read).toBe(true);

    const secondToggle = await toggleRead(userId, book.id);
    expect(secondToggle.read).toBe(false);
  }, 20000);

  it("ac029 rejects toggling a book owned by another user as not found", async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const shelf = await createShelf(owner, { name: "Classics" });
    const book = await addBook(owner, shelf.id, { title: "Moby Dick", author: "Herman Melville" });

    await expect(toggleRead(other, book.id)).rejects.toBeInstanceOf(BookNotFoundError);
  }, 20000);

  it("ac029 rejects toggling an unknown book id as not found", async () => {
    const userId = await makeUser();

    await expect(toggleRead(userId, randomUUID())).rejects.toBeInstanceOf(BookNotFoundError);
  }, 20000);
});
