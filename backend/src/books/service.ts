/**
 * Book creation and listing logic for a shelf the signed-in user owns.
 *
 * A shelf owned by someone else (or no shelf with this id at all) is reported the same
 * way as the shelves service does: ShelfNotFoundError, mapped to 404 by the route.
 */
import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";

import { type BookDeleteOut, type BookIn, type BookOut, type BooksOut } from "../api-models.js";
import { db } from "../db.js";
import { ERR_BOOK_NOT_FOUND, ERR_SHELF_FULL } from "../errors.js";
import { books, shelves } from "../schema.js";
import { ShelfNotFoundError } from "../shelves/service.js";

/** Thrown by `toggleBookRead` / `deleteBook` when no book with this id is owned (through
 * its shelf) by the user (AC-014). */
export class BookNotFoundError extends Error {
  constructor() {
    super(ERR_BOOK_NOT_FOUND.message);
    this.name = "BookNotFoundError";
  }
}

/** Thrown by `addBook` when the shelf already holds the per-shelf book limit (AC-035 / US-015). */
export class ShelfFullError extends Error {
  constructor() {
    super(ERR_SHELF_FULL.message);
    this.name = "ShelfFullError";
  }
}

/** The per-shelf book limit when MAX_BOOKS_PER_SHELF is not explicitly set (AC-035). */
const DEFAULT_MAX_BOOKS_PER_SHELF = 50;

/** Reads the configured per-shelf book limit, falling back to the default (AC-035). */
function maxBooksPerShelf(): number {
  const configured = process.env.MAX_BOOKS_PER_SHELF;
  if (configured === undefined || configured === "") {
    return DEFAULT_MAX_BOOKS_PER_SHELF;
  }
  const parsed = Number(configured);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MAX_BOOKS_PER_SHELF;
}

async function ownedShelfId(
  database: Awaited<ReturnType<typeof db>>,
  userId: string,
  shelfId: string,
): Promise<void> {
  const existing = await database
    .select({ id: shelves.id })
    .from(shelves)
    .where(and(eq(shelves.id, shelfId), eq(shelves.userId, userId)))
    .limit(1);
  if (existing.length === 0) {
    throw new ShelfNotFoundError();
  }
}

/**
 * Adds a book to a shelf the signed-in user owns, starting not-read, or throws
 * ShelfNotFoundError when no shelf with this id is owned by the user.
 */
export async function addBook(userId: string, shelfId: string, input: BookIn): Promise<BookOut> {
  const database = await db();
  await ownedShelfId(database, userId, shelfId);

  const existing = await database
    .select({ id: books.id })
    .from(books)
    .where(eq(books.shelfId, shelfId));
  if (existing.length >= maxBooksPerShelf()) {
    throw new ShelfFullError();
  }

  const id = randomUUID();
  const [created] = await database
    .insert(books)
    .values({ id, shelfId, title: input.title, author: input.author, read: false })
    .returning({ id: books.id, title: books.title, author: books.author, read: books.read });

  return created;
}

/**
 * Lists the books on a shelf the signed-in user owns, or throws ShelfNotFoundError when
 * no shelf with this id is owned by the user.
 */
export async function listBooks(userId: string, shelfId: string): Promise<BooksOut> {
  const database = await db();
  await ownedShelfId(database, userId, shelfId);

  const rows = await database
    .select({ id: books.id, title: books.title, author: books.author, read: books.read })
    .from(books)
    .where(eq(books.shelfId, shelfId));

  return { books: rows };
}

async function ownedBook(
  database: Awaited<ReturnType<typeof db>>,
  userId: string,
  bookId: string,
): Promise<void> {
  const existing = await database
    .select({ id: books.id })
    .from(books)
    .innerJoin(shelves, eq(books.shelfId, shelves.id))
    .where(and(eq(books.id, bookId), eq(shelves.userId, userId)))
    .limit(1);
  if (existing.length === 0) {
    throw new BookNotFoundError();
  }
}

/**
 * Toggles the read status of a book on a shelf the signed-in user owns, or throws
 * BookNotFoundError when no book with this id is owned (through its shelf) by the user
 * (AC-014).
 */
export async function toggleBookRead(userId: string, bookId: string): Promise<BookOut> {
  const database = await db();
  await ownedBook(database, userId, bookId);

  const [existing] = await database
    .select({ id: books.id, read: books.read })
    .from(books)
    .where(eq(books.id, bookId))
    .limit(1);

  const [updated] = await database
    .update(books)
    .set({ read: !existing.read })
    .where(eq(books.id, bookId))
    .returning({ id: books.id, title: books.title, author: books.author, read: books.read });

  return updated;
}

/**
 * Deletes a book on a shelf the signed-in user owns, or throws BookNotFoundError when
 * no book with this id is owned (through its shelf) by the user (AC-014).
 */
export async function deleteBook(userId: string, bookId: string): Promise<BookDeleteOut> {
  const database = await db();
  await ownedBook(database, userId, bookId);

  await database.delete(books).where(eq(books.id, bookId));

  return { deleted: true };
}
