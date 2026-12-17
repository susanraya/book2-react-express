/**
 * Handlers for API.
 *
 * Endpoints the approved API spec declares without naming a component that owns them.
 *
 * Every handler is a stub returning a placeholder. The shape comes from the approved
 * API spec; the behaviour does not exist yet.
 */
import { Router, type Request, type Response } from "express";

import {
  ApiErrorOut,
  AuthMeOut,
  BookDeleteOut,
  BookIn,
  BooksOut,
  BookOut,
  ShelfDeleteOut,
  ShelfIn,
  ShelfOut,
  SigninIn,
  SigninOut,
  SignoutOut,
} from "../api-models.js";
import {
  bearerToken,
  currentUser,
  InvalidCredentialsError,
  signin,
  signout,
  UnauthenticatedError,
  userIdForToken,
} from "../auth/service.js";
import {
  addBook,
  BookNotFoundError,
  deleteBook,
  listBooks,
  ShelfFullError,
  toggleRead,
} from "../books/service.js";
import {
  ERR_BOOK_NOT_FOUND,
  ERR_INVALID_CREDENTIALS,
  ERR_SHELF_FULL,
  ERR_SHELF_NAME_TAKEN,
  ERR_SHELF_NOT_FOUND,
  ERR_UNAUTHENTICATED,
  ERR_VALIDATION,
} from "../errors.js";
import { registry } from "../openapi.js";
import {
  createShelf,
  deleteShelf,
  ShelfNameTakenError,
  ShelfNotFoundError,
} from "../shelves/service.js";

export const router = Router();

/**
 * Guards a stub endpoint behind the current session (AC-007 / AC-008): with no bearer
 * token, an unknown one, or one already revoked, it writes the generic 401 and returns
 * undefined; a handler that gets undefined back must not do anything else with the
 * response. Otherwise it returns the signed-in user's id.
 */
export function requireSession(req: Request, res: Response): string | undefined {
  const token = bearerToken(req.header("authorization"));
  const userId = token ? userIdForToken(token) : undefined;
  if (!userId) {
    res.status(ERR_UNAUTHENTICATED.status).json({
      code: ERR_UNAUTHENTICATED.code,
      message: ERR_UNAUTHENTICATED.message,
    });
    return undefined;
  }
  return userId;
}

/** Sign in with email and password; returns an opaque session token. Invalid credentials return one generic message. */
registry.registerPath({
  method: "post",
  path: "/auth/signin",
  operationId: "post_auth_signin",
  summary:
    "Sign in with email and password; returns an opaque session token. Invalid credentials return one generic message.",
  request: {
    body: { content: { "application/json": { schema: SigninIn } } },
  },
  responses: {
    200: {
      description: "Signed in",
      content: { "application/json": { schema: SigninOut } },
    },
    400: {
      description: ERR_VALIDATION.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
    401: {
      description: ERR_INVALID_CREDENTIALS.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
  },
});
router.post("/auth/signin", (req, res) => {
  const parsed = SigninIn.safeParse(req.body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? ERR_VALIDATION.message;
    res.status(ERR_VALIDATION.status).json({ code: ERR_VALIDATION.code, message });
    return;
  }

  signin(parsed.data)
    .then((result) => {
      res.status(200).json(result);
    })
    .catch((error: unknown) => {
      if (error instanceof InvalidCredentialsError) {
        res.status(ERR_INVALID_CREDENTIALS.status).json({
          code: ERR_INVALID_CREDENTIALS.code,
          message: error.message,
        });
        return;
      }
      throw error;
    });
});

/** End the current session by revoking its token server-side. */
registry.registerPath({
  method: "post",
  path: "/auth/signout",
  operationId: "post_auth_signout",
  summary: "End the current session by revoking its token server-side.",
  responses: {
    200: {
      description: "Session ended",
      content: { "application/json": { schema: SignoutOut } },
    },
    401: {
      description: ERR_UNAUTHENTICATED.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
  },
});
router.post("/auth/signout", (req, res) => {
  const token = bearerToken(req.header("authorization"));

  signout(token)
    .then((result) => {
      res.status(200).json(result);
    })
    .catch((error: unknown) => {
      if (error instanceof UnauthenticatedError) {
        res.status(ERR_UNAUTHENTICATED.status).json({
          code: ERR_UNAUTHENTICATED.code,
          message: ERR_UNAUTHENTICATED.message,
        });
        return;
      }
      throw error;
    });
});

/** Return the current signed-in user if the token is valid, so the SPA can restore session state. */
registry.registerPath({
  method: "get",
  path: "/auth/me",
  operationId: "get_auth_me",
  summary:
    "Return the current signed-in user if the token is valid, so the SPA can restore session state.",
  responses: {
    200: {
      description: "The signed-in user",
      content: { "application/json": { schema: AuthMeOut } },
    },
    401: {
      description: ERR_UNAUTHENTICATED.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
  },
});
router.get("/auth/me", (req, res) => {
  const token = bearerToken(req.header("authorization"));

  currentUser(token)
    .then((result) => {
      res.status(200).json(result);
    })
    .catch((error: unknown) => {
      if (error instanceof UnauthenticatedError) {
        res.status(ERR_UNAUTHENTICATED.status).json({
          code: ERR_UNAUTHENTICATED.code,
          message: ERR_UNAUTHENTICATED.message,
        });
        return;
      }
      throw error;
    });
});

/** Create a shelf with a name up to 100 characters, unique per user. */
registry.registerPath({
  method: "post",
  path: "/shelves",
  operationId: "post_shelves",
  summary: "Create a shelf with a name up to 100 characters, unique per user.",
  request: {
    body: { content: { "application/json": { schema: ShelfIn } } },
  },
  responses: {
    201: {
      description: "The new shelf",
      content: { "application/json": { schema: ShelfOut } },
    },
    400: {
      description: ERR_VALIDATION.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
    401: {
      description: ERR_UNAUTHENTICATED.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
    409: {
      description: ERR_SHELF_NAME_TAKEN.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
  },
});
router.post("/shelves", (req, res) => {
  const userId = requireSession(req, res);
  if (!userId) return;

  const parsed = ShelfIn.safeParse(req.body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? ERR_VALIDATION.message;
    res.status(ERR_VALIDATION.status).json({ code: ERR_VALIDATION.code, message });
    return;
  }

  createShelf(userId, parsed.data)
    .then((shelf) => {
      res.status(201).json(shelf);
    })
    .catch((error: unknown) => {
      if (error instanceof ShelfNameTakenError) {
        res.status(ERR_SHELF_NAME_TAKEN.status).json({
          code: ERR_SHELF_NAME_TAKEN.code,
          message: error.message,
        });
        return;
      }
      throw error;
    });
});

/** Delete a shelf the user owns; its books are cascade-deleted. Another user's shelf is not found. */
registry.registerPath({
  method: "delete",
  path: "/shelves/:shelfId",
  operationId: "delete_shelves_shelfid",
  summary:
    "Delete a shelf the user owns; its books are cascade-deleted. Another user's shelf is not found.",
  responses: {
    200: {
      description: "The shelf (and its books) were deleted",
      content: { "application/json": { schema: ShelfDeleteOut } },
    },
    401: {
      description: ERR_UNAUTHENTICATED.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
    404: {
      description: ERR_SHELF_NOT_FOUND.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
  },
});
router.delete("/shelves/:shelfId", (req, res) => {
  const userId = requireSession(req, res);
  if (!userId) return;

  deleteShelf(userId, req.params.shelfId)
    .then((result) => {
      res.status(200).json(result);
    })
    .catch((error: unknown) => {
      if (error instanceof ShelfNotFoundError) {
        res.status(ERR_SHELF_NOT_FOUND.status).json({
          code: ERR_SHELF_NOT_FOUND.code,
          message: error.message,
        });
        return;
      }
      throw error;
    });
});

/** List books on a shelf the user owns, newest-first, with title, author, and read status. */
registry.registerPath({
  method: "get",
  path: "/shelves/:shelfId/books",
  operationId: "get_shelves_shelfid_books",
  summary:
    "List books on a shelf the user owns, newest-first, with title, author, and read status.",
  responses: {
    200: {
      description: "The shelf's books",
      content: { "application/json": { schema: BooksOut } },
    },
    401: {
      description: ERR_UNAUTHENTICATED.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
    404: {
      description: ERR_SHELF_NOT_FOUND.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
  },
});
router.get("/shelves/:shelfId/books", (req, res) => {
  const userId = requireSession(req, res);
  if (!userId) return;

  listBooks(userId, req.params.shelfId)
    .then((result) => {
      res.status(200).json(result);
    })
    .catch((error: unknown) => {
      if (error instanceof ShelfNotFoundError) {
        res.status(ERR_SHELF_NOT_FOUND.status).json({
          code: ERR_SHELF_NOT_FOUND.code,
          message: error.message,
        });
        return;
      }
      throw error;
    });
});

/** Add a book with required title and author; starts not-read. Rejected when the shelf is full. */
registry.registerPath({
  method: "post",
  path: "/shelves/:shelfId/books",
  operationId: "post_shelves_shelfid_books",
  summary:
    "Add a book with required title and author; starts not-read. Rejected when the shelf is full.",
  request: {
    body: { content: { "application/json": { schema: BookIn } } },
  },
  responses: {
    201: {
      description: "The new book",
      content: { "application/json": { schema: BookOut } },
    },
    400: {
      description: ERR_VALIDATION.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
    401: {
      description: ERR_UNAUTHENTICATED.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
    404: {
      description: ERR_SHELF_NOT_FOUND.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
    409: {
      description: ERR_SHELF_FULL.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
  },
});
router.post("/shelves/:shelfId/books", (req, res) => {
  const userId = requireSession(req, res);
  if (!userId) return;

  const parsed = BookIn.safeParse(req.body);
  if (!parsed.success) {
    // AC-025: whichever of title/author is missing, the message names both.
    res
      .status(ERR_VALIDATION.status)
      .json({ code: ERR_VALIDATION.code, message: "title and author are required" });
    return;
  }

  addBook(userId, req.params.shelfId, parsed.data)
    .then((book) => {
      res.status(201).json(book);
    })
    .catch((error: unknown) => {
      if (error instanceof ShelfNotFoundError) {
        res.status(ERR_SHELF_NOT_FOUND.status).json({
          code: ERR_SHELF_NOT_FOUND.code,
          message: error.message,
        });
        return;
      }
      if (error instanceof ShelfFullError) {
        res.status(ERR_SHELF_FULL.status).json({
          code: ERR_SHELF_FULL.code,
          message: error.message,
        });
        return;
      }
      throw error;
    });
});

/** Toggle a book's read status. Another user's book is not found. */
registry.registerPath({
  method: "patch",
  path: "/books/:bookId",
  operationId: "patch_books_bookid",
  summary: "Toggle a book's read status. Another user's book is not found.",
  responses: {
    200: {
      description: "The book, with its new read status",
      content: { "application/json": { schema: BookOut } },
    },
    401: {
      description: ERR_UNAUTHENTICATED.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
    404: {
      description: ERR_BOOK_NOT_FOUND.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
  },
});
router.patch("/books/:bookId", (req, res) => {
  const userId = requireSession(req, res);
  if (!userId) return;

  toggleRead(userId, req.params.bookId)
    .then((book) => {
      res.status(200).json(book);
    })
    .catch((error: unknown) => {
      if (error instanceof BookNotFoundError) {
        res.status(ERR_BOOK_NOT_FOUND.status).json({
          code: ERR_BOOK_NOT_FOUND.code,
          message: error.message,
        });
        return;
      }
      throw error;
    });
});

/** Delete a book the user owns so it no longer appears. Another user's book is not found. */
registry.registerPath({
  method: "delete",
  path: "/books/:bookId",
  operationId: "delete_books_bookid",
  summary: "Delete a book the user owns so it no longer appears. Another user's book is not found.",
  responses: {
    200: {
      description: "The book was deleted",
      content: { "application/json": { schema: BookDeleteOut } },
    },
    401: {
      description: ERR_UNAUTHENTICATED.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
    404: {
      description: ERR_BOOK_NOT_FOUND.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
  },
});
router.delete("/books/:bookId", (req, res) => {
  const userId = requireSession(req, res);
  if (!userId) return;

  deleteBook(userId, req.params.bookId)
    .then((result) => {
      res.status(200).json(result);
    })
    .catch((error: unknown) => {
      if (error instanceof BookNotFoundError) {
        res.status(ERR_BOOK_NOT_FOUND.status).json({
          code: ERR_BOOK_NOT_FOUND.code,
          message: error.message,
        });
        return;
      }
      throw error;
    });
});
