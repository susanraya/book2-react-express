/**
 * Book creation and listing logic for a shelf the signed-in user owns.
 *
 * A shelf owned by someone else (or no shelf with this id at all) is reported the same
 * way as the shelves service does: ShelfNotFoundError, mapped to 404 by the route.
 */
import { randomUUID } from "node:crypto";

import { and, desc, eq } from "drizzle-orm";

import { type BookDeleteOut, type BookIn, type BookOut, type BooksOut } from "../api-models.js";
import { db } from "../db.js";
import { ERR_BOOK_NOT_FOUND, ERR_SHELF_FULL } from "../errors.js";
import { books, shelves } from "../schema.js";
import { ShelfNotFoundError } from "../shelves/service.js";

/** Thrown by `toggleRead` when no book with this id is owned by the signed-in user. */
export class BookNotFoundError extends Error {
  constructor() {
    super(ERR_BOOK_NOT_FOUND.message);
    this.name = "BookNotFoundError";
  }
}

/** The most books a shelf may hold (AC-026); defaults to 50 when unset. */
function maxBooksPerShelf(): number {
  const raw = process.env.MAX_BOOKS_PER_SHELF;
  const parsed = raw ? Number.parseInt(raw, 10) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 50;
}

/** Thrown by `addBook` when the shelf already holds MAX_BOOKS_PER_SHELF books (AC-026). */
export class ShelfFullError extends Error {
  constructor() {
    super(ERR_SHELF_FULL.message);
    this.name = "ShelfFullError";
  }
}

/**
 * Whether `id` looks like a UUID. Ids from outside the app (route params, test data)
 * never go straight into a `uuid` column lookup: PostgreSQL rejects a malformed value
 * with a thrown error instead of an empty result, and that error would otherwise escape
 * the route's `.catch` (it only recognises the not-found errors below) and leave the
 * request hanging with no response.
 */
function isUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

async function ownedShelfId(
  database: Awaited<ReturnType<typeof db>>,
  userId: string,
  shelfId: string,
): Promise<void> {
  if (!isUuid(shelfId)) {
    throw new ShelfNotFoundError();
  }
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
 * ShelfNotFoundError when no shelf with this id is owned by the user, or ShelfFullError
 * when the shelf already holds MAX_BOOKS_PER_SHELF books (AC-026).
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
 * Lists the books on a shelf the signed-in user owns, newest-added first (AC-027), or an
 * empty list when the shelf has no books yet (AC-028). Throws ShelfNotFoundError when no
 * shelf with this id is owned by the user.
 */
export async function listBooks(userId: string, shelfId: string): Promise<BooksOut> {
  const database = await db();
  await ownedShelfId(database, userId, shelfId);

  const rows = await database
    .select({ id: books.id, title: books.title, author: books.author, read: books.read })
    .from(books)
    .where(eq(books.shelfId, shelfId))
    .orderBy(desc(books.addedOrder));

  return { books: rows };
}

/**
 * Toggles a book's read status (AC-029 / AC-030): a not-read book becomes read and a
 * read book becomes not-read. Throws BookNotFoundError when no book with this id is
 * owned by the signed-in user (its shelf belongs to someone else, or the id is unknown).
 */
export async function toggleRead(userId: string, bookId: string): Promise<BookOut> {
  const database = await db();

  if (!isUuid(bookId)) {
    throw new BookNotFoundError();
  }

  const existing = await database
    .select({ id: books.id, read: books.read })
    .from(books)
    .innerJoin(shelves, eq(books.shelfId, shelves.id))
    .where(and(eq(books.id, bookId), eq(shelves.userId, userId)))
    .limit(1);

  const current = existing[0];
  if (!current) {
    throw new BookNotFoundError();
  }

  const [updated] = await database
    .update(books)
    .set({ read: !current.read })
    .where(eq(books.id, bookId))
    .returning({ id: books.id, title: books.title, author: books.author, read: books.read });

  return updated;
}

/**
 * Deletes a book the signed-in user owns (AC-031), freeing up a slot on its shelf so a
 * new book can be added again (AC-032). Throws BookNotFoundError when no book with this
 * id is owned by the signed-in user (its shelf belongs to someone else, or the id is
 * unknown).
 */
export async function deleteBook(userId: string, bookId: string): Promise<BookDeleteOut> {
  const database = await db();

  if (!isUuid(bookId)) {
    throw new BookNotFoundError();
  }

  const existing = await database
    .select({ id: books.id })
    .from(books)
    .innerJoin(shelves, eq(books.shelfId, shelves.id))
    .where(and(eq(books.id, bookId), eq(shelves.userId, userId)))
    .limit(1);
  if (existing.length === 0) {
    throw new BookNotFoundError();
  }

  await database.delete(books).where(eq(books.id, bookId));

  return { deleted: true };
}
