/**
 * Shelf creation logic: checks the signed-in user does not already have a shelf with
 * this name, then creates the shelf.
 */
import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";

import {
  type ShelfDeleteOut,
  type ShelfIn,
  type ShelfOut,
  type ShelvesOut,
} from "../api-models.js";
import { db } from "../db.js";
import { ERR_SHELF_NAME_TAKEN, ERR_SHELF_NOT_FOUND } from "../errors.js";
import { books, shelves } from "../schema.js";

/** Thrown by `createShelf` when the user already has a shelf with this name (AC-017). */
export class ShelfNameTakenError extends Error {
  constructor() {
    super(ERR_SHELF_NAME_TAKEN.message);
    this.name = "ShelfNameTakenError";
  }
}

/** Thrown by `deleteShelf` when no shelf with this id is owned by the user (AC-022 / AC-023). */
export class ShelfNotFoundError extends Error {
  constructor() {
    super(ERR_SHELF_NOT_FOUND.message);
    this.name = "ShelfNotFoundError";
  }
}

/**
 * Creates a shelf for the signed-in user from a validated body, or throws
 * ShelfNameTakenError when the user already has a shelf with this name (AC-016 / AC-017).
 */
export async function createShelf(userId: string, input: ShelfIn): Promise<ShelfOut> {
  const database = await db();

  const existing = await database
    .select({ id: shelves.id })
    .from(shelves)
    .where(and(eq(shelves.userId, userId), eq(shelves.name, input.name)))
    .limit(1);
  if (existing.length > 0) {
    throw new ShelfNameTakenError();
  }

  const id = randomUUID();
  const [created] = await database
    .insert(shelves)
    .values({ id, userId, name: input.name })
    .returning({ id: shelves.id, name: shelves.name });

  return { id: created.id, name: created.name };
}

/**
 * Lists the signed-in user's shelves by name (AC-020 / AC-021). Returns an empty list
 * when the user owns none.
 */
export async function listShelves(userId: string): Promise<ShelvesOut> {
  const database = await db();

  const rows = await database
    .select({ id: shelves.id, name: shelves.name })
    .from(shelves)
    .where(eq(shelves.userId, userId));

  return { shelves: rows };
}

/**
 * Deletes a shelf the user owns, cascade-deleting its books first (AC-022 / AC-023), or
 * throws ShelfNotFoundError when no shelf with this id is owned by the user.
 */
export async function deleteShelf(userId: string, shelfId: string): Promise<ShelfDeleteOut> {
  const database = await db();

  const existing = await database
    .select({ id: shelves.id })
    .from(shelves)
    .where(and(eq(shelves.id, shelfId), eq(shelves.userId, userId)))
    .limit(1);
  if (existing.length === 0) {
    throw new ShelfNotFoundError();
  }

  await database.delete(books).where(eq(books.shelfId, shelfId));
  await database.delete(shelves).where(and(eq(shelves.id, shelfId), eq(shelves.userId, userId)));

  return { deleted: true };
}
