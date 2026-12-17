/**
 * Drizzle tables.
 *
 * `db()` creates every table exported from this module the first time it connects.
 * There are no migrations, so never alter or drop a table here.
 */
import { pgTable, text, uuid } from "drizzle-orm/pg-core";

/** A registered account. The password is never stored in plain text, only its hash. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
});
