/**
 * Book creation and listing logic for a shelf the signed-in user owns.
 *
 * A shelf owned by someone else (or no shelf with this id at all) is reported the same
 * way as the shelves service does: ShelfNotFoundError, mapped to 404 by the route.
 */
import { randomUUID } from "node:crypto";

import { and, desc, eq } from "drizzle-orm";

import { type BookIn, type BookOut, type BooksOut } from "../api-models.js";
import { db } from "../db.js";
import { ERR_SHELF_FULL } from "../errors.js";
import { books, shelves } from "../schema.js";
import { ShelfNotFoundError } from "../shelves/service.js";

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
