/**
 * Handlers for API.
 *
 * Endpoints the approved API spec declares without naming a component that owns them.
 *
 * Every handler is a stub returning a placeholder. The shape comes from the approved
 * API spec; the behaviour does not exist yet.
 */
import { Router } from "express";

import { registry, stubResponses } from "../openapi.js";
import { notImplemented } from "../stubs.js";

export const router = Router();

/** Create an account with email and password; returns an opaque session token on success. */
registry.registerPath({
  method: "post",
  path: "/auth/signup",
  operationId: "post_auth_signup",
  summary: "Create an account with email and password; returns an opaque session token on success.",
  responses: stubResponses,
});
router.post("/auth/signup", (_req, res) => {
  res.json(notImplemented("POST /auth/signup"));
});

/** Sign in with email and password; returns an opaque session token. Invalid credentials return one generic message. */
registry.registerPath({
  method: "post",
  path: "/auth/signin",
  operationId: "post_auth_signin",
  summary: "Sign in with email and password; returns an opaque session token. Invalid credentials return one generic message.",
  responses: stubResponses,
});
router.post("/auth/signin", (_req, res) => {
  res.json(notImplemented("POST /auth/signin"));
});

/** End the current session by revoking its token server-side. */
registry.registerPath({
  method: "post",
  path: "/auth/signout",
  operationId: "post_auth_signout",
  summary: "End the current session by revoking its token server-side.",
  responses: stubResponses,
});
router.post("/auth/signout", (_req, res) => {
  res.json(notImplemented("POST /auth/signout"));
});

/** Return the current signed-in user if the token is valid, so the SPA can restore session state. */
registry.registerPath({
  method: "get",
  path: "/auth/me",
  operationId: "get_auth_me",
  summary: "Return the current signed-in user if the token is valid, so the SPA can restore session state.",
  responses: stubResponses,
});
router.get("/auth/me", (_req, res) => {
  res.json(notImplemented("GET /auth/me"));
});

/** List the signed-in user's shelves by name. */
registry.registerPath({
  method: "get",
  path: "/shelves",
  operationId: "get_shelves",
  summary: "List the signed-in user's shelves by name.",
  responses: stubResponses,
});
router.get("/shelves", (_req, res) => {
  res.json(notImplemented("GET /shelves"));
});

/** Create a shelf with a name up to 100 characters, unique per user. */
registry.registerPath({
  method: "post",
  path: "/shelves",
  operationId: "post_shelves",
  summary: "Create a shelf with a name up to 100 characters, unique per user.",
  responses: stubResponses,
});
router.post("/shelves", (_req, res) => {
  res.json(notImplemented("POST /shelves"));
});

/** Delete a shelf the user owns; its books are cascade-deleted. Another user's shelf is not found. */
registry.registerPath({
  method: "delete",
  path: "/shelves/:shelfId",
  operationId: "delete_shelves_shelfid",
  summary: "Delete a shelf the user owns; its books are cascade-deleted. Another user's shelf is not found.",
  responses: stubResponses,
});
router.delete("/shelves/:shelfId", (_req, res) => {
  res.json(notImplemented("DELETE /shelves/:shelfId"));
});

/** List books on a shelf the user owns, newest-first, with title, author, and read status. */
registry.registerPath({
  method: "get",
  path: "/shelves/:shelfId/books",
  operationId: "get_shelves_shelfid_books",
  summary: "List books on a shelf the user owns, newest-first, with title, author, and read status.",
  responses: stubResponses,
});
router.get("/shelves/:shelfId/books", (_req, res) => {
  res.json(notImplemented("GET /shelves/:shelfId/books"));
});

/** Add a book with required title and author; starts not-read. Rejected when the shelf is full. */
registry.registerPath({
  method: "post",
  path: "/shelves/:shelfId/books",
  operationId: "post_shelves_shelfid_books",
  summary: "Add a book with required title and author; starts not-read. Rejected when the shelf is full.",
  responses: stubResponses,
});
router.post("/shelves/:shelfId/books", (_req, res) => {
  res.json(notImplemented("POST /shelves/:shelfId/books"));
});

/** Toggle a book's read status. Another user's book is not found. */
registry.registerPath({
  method: "patch",
  path: "/books/:bookId",
  operationId: "patch_books_bookid",
  summary: "Toggle a book's read status. Another user's book is not found.",
  responses: stubResponses,
});
router.patch("/books/:bookId", (_req, res) => {
  res.json(notImplemented("PATCH /books/:bookId"));
});

/** Delete a book the user owns so it no longer appears. Another user's book is not found. */
registry.registerPath({
  method: "delete",
  path: "/books/:bookId",
  operationId: "delete_books_bookid",
  summary: "Delete a book the user owns so it no longer appears. Another user's book is not found.",
  responses: stubResponses,
});
router.delete("/books/:bookId", (_req, res) => {
  res.json(notImplemented("DELETE /books/:bookId"));
});
