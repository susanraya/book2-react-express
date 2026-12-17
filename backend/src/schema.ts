/**
 * Drizzle tables.
 *
 * `db()` creates every table exported from this module the first time it connects.
 * There are no migrations, so never alter or drop a table here.
 */
import { boolean, pgTable, text, uuid } from "drizzle-orm/pg-core";

/** A registered account. The password is never stored in plain text, only its hash. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
});

/**
 * A shelf a user created to organise their books. The name is unique per user; that
 * uniqueness is enforced in `shelves/service.ts` (the hand-rolled `CREATE TABLE` in
 * `db.ts` does not emit table-level unique constraints beyond a single column).
 */
export const shelves = pgTable("shelves", {
  id: uuid("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  name: text("name").notNull(),
});

/**
 * A book on a shelf. Deleted along with its shelf (US-009): `deleteShelf` removes the
 * shelf's books before the shelf itself, since the hand-rolled `CREATE TABLE` in `db.ts`
 * does not emit `ON DELETE CASCADE`.
 */
export const books = pgTable("books", {
  id: uuid("id").primaryKey(),
  shelfId: uuid("shelf_id")
    .notNull()
    .references(() => shelves.id),
  title: text("title").notNull(),
  author: text("author").notNull(),
  read: boolean("read").notNull().default(false),
});
