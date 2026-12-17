/**
 * Shelf creation logic: checks the signed-in user does not already have a shelf with
 * this name, then creates the shelf.
 */
import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";

import { type ShelfIn, type ShelfOut } from "../api-models.js";
import { db } from "../db.js";
import { ERR_SHELF_NAME_TAKEN } from "../errors.js";
import { shelves } from "../schema.js";

/** Thrown by `createShelf` when the user already has a shelf with this name (AC-017). */
export class ShelfNameTakenError extends Error {
  constructor() {
    super(ERR_SHELF_NAME_TAKEN.message);
    this.name = "ShelfNameTakenError";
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
