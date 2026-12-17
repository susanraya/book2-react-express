/**
 * Error codes the API's endpoints return.
 *
 * One constant per error, with its HTTP status and a short message. Every error
 * response uses the `ApiErrorOut` schema with one of these as its body.
 */

/** POST /auth/signup: the email submitted already has an account. */
export const ERR_EMAIL_ALREADY_REGISTERED = {
  status: 409,
  code: "EMAIL_ALREADY_REGISTERED",
  message: "Email is already registered",
} as const;

/** POST /auth/signup: the email or password is missing, or the email is malformed. */
export const ERR_VALIDATION = {
  status: 400,
  code: "VALIDATION_ERROR",
  message: "Validation failed",
} as const;

/** POST /auth/signin: the email is unknown or the password is wrong. Never reveals which. */
export const ERR_INVALID_CREDENTIALS = {
  status: 401,
  code: "INVALID_CREDENTIALS",
  message: "invalid email or password",
} as const;

/** GET /auth/me: no session token was sent, or it does not match a live session. */
export const ERR_UNAUTHENTICATED = {
  status: 401,
  code: "UNAUTHENTICATED",
  message: "No signed-in user",
} as const;

/** POST /shelves: the signed-in user already has a shelf with this name. */
export const ERR_SHELF_NAME_TAKEN = {
  status: 409,
  code: "SHELF_NAME_TAKEN",
  message: "A shelf with this name already exists",
} as const;

/** DELETE /shelves/:shelfId: no shelf with this id is owned by the signed-in user. */
export const ERR_SHELF_NOT_FOUND = {
  status: 404,
  code: "SHELF_NOT_FOUND",
  message: "Shelf not found",
} as const;

/** PATCH /books/:bookId, DELETE /books/:bookId: no book with this id is owned (through
 * its shelf) by the signed-in user. */
export const ERR_BOOK_NOT_FOUND = {
  status: 404,
  code: "BOOK_NOT_FOUND",
  message: "Book not found",
} as const;

/** POST /shelves/:shelfId/books: the shelf already holds the per-shelf book limit
 * (AC-035 / US-015). */
export const ERR_SHELF_FULL = {
  status: 400,
  code: "SHELF_FULL",
  message: "This shelf is full",
} as const;
