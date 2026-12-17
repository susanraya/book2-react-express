/**
 * Request and response schemas for the API's endpoints.
 *
 * Each schema is a zod schema named for the OpenAPI document (`.openapi("Name")`),
 * exported together with its inferred type. The frontend's generated client, and the
 * Test Writer's tests, are built from these shapes.
 */
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

/** The body of every error response, whatever the endpoint. */
export const ApiErrorOut = z
  .object({
    code: z.string().openapi({ example: "VALIDATION_ERROR" }),
    message: z.string().openapi({ example: "email is required" }),
  })
  .openapi("ApiErrorOut");
export type ApiErrorOut = z.infer<typeof ApiErrorOut>;

/** The signed-in user, as returned by auth endpoints. Never carries the password. */
export const UserOut = z
  .object({
    id: z.string().openapi({ example: "f3b1c2d4-0000-4000-8000-000000000000" }),
    email: z.string().email().openapi({ example: "alice@example.com" }),
  })
  .openapi("UserOut");
export type UserOut = z.infer<typeof UserOut>;

/** POST /auth/signup request body. */
export const SignupIn = z
  .object({
    email: z.string().email().openapi({ example: "alice@example.com" }),
    password: z.string().min(1).openapi({ example: "P@ssw0rd!" }),
  })
  .openapi("SignupIn");
export type SignupIn = z.infer<typeof SignupIn>;

/** POST /auth/signup success response: the opaque session token and the new user. */
export const SignupOut = z
  .object({
    token: z.string().openapi({ example: "opaque-session-token" }),
    user: UserOut,
  })
  .openapi("SignupOut");
export type SignupOut = z.infer<typeof SignupOut>;

/** GET /auth/me success response: the signed-in user restored from the session token. */
export const AuthMeOut = z
  .object({
    user: UserOut,
  })
  .openapi("AuthMeOut");
export type AuthMeOut = z.infer<typeof AuthMeOut>;

/** POST /auth/signin request body. */
export const SigninIn = z
  .object({
    email: z.string().email().openapi({ example: "alice@example.com" }),
    password: z.string().min(1).openapi({ example: "P@ssw0rd!" }),
  })
  .openapi("SigninIn");
export type SigninIn = z.infer<typeof SigninIn>;

/** POST /auth/signin success response: the opaque session token and the signed-in user. */
export const SigninOut = z
  .object({
    token: z.string().openapi({ example: "opaque-session-token" }),
    user: UserOut,
  })
  .openapi("SigninOut");
export type SigninOut = z.infer<typeof SigninOut>;

/** POST /auth/signout success response: confirms the session token has been revoked. */
export const SignoutOut = z
  .object({
    signedOut: z.boolean().openapi({ example: true }),
  })
  .openapi("SignoutOut");
export type SignoutOut = z.infer<typeof SignoutOut>;

/** POST /shelves request body. */
export const ShelfIn = z
  .object({
    name: z
      .string()
      .min(1, "name is required")
      .max(100, "name must be at most 100 characters")
      .openapi({ example: "Fiction" }),
  })
  .openapi("ShelfIn");
export type ShelfIn = z.infer<typeof ShelfIn>;

/** A shelf, as returned by the shelves endpoints. */
export const ShelfOut = z
  .object({
    id: z.string().openapi({ example: "f3b1c2d4-0000-4000-8000-000000000000" }),
    name: z.string().openapi({ example: "Fiction" }),
  })
  .openapi("ShelfOut");
export type ShelfOut = z.infer<typeof ShelfOut>;

/** GET /shelves success response: the signed-in user's shelves, by name. */
export const ShelvesOut = z
  .object({
    shelves: z.array(ShelfOut),
  })
  .openapi("ShelvesOut");
export type ShelvesOut = z.infer<typeof ShelvesOut>;

/** DELETE /shelves/:shelfId success response: confirms the shelf (and its books) were deleted. */
export const ShelfDeleteOut = z
  .object({
    deleted: z.boolean().openapi({ example: true }),
  })
  .openapi("ShelfDeleteOut");
export type ShelfDeleteOut = z.infer<typeof ShelfDeleteOut>;

/** POST /shelves/:shelfId/books request body. */
export const BookIn = z
  .object({
    title: z.string().min(1, "title is required").openapi({ example: "Dune" }),
    author: z.string().min(1, "author is required").openapi({ example: "Frank Herbert" }),
  })
  .openapi("BookIn");
export type BookIn = z.infer<typeof BookIn>;

/** A book, as returned by the books endpoints. */
export const BookOut = z
  .object({
    id: z.string().openapi({ example: "f3b1c2d4-0000-4000-8000-000000000001" }),
    title: z.string().openapi({ example: "Dune" }),
    author: z.string().openapi({ example: "Frank Herbert" }),
    read: z.boolean().openapi({ example: false }),
  })
  .openapi("BookOut");
export type BookOut = z.infer<typeof BookOut>;

/** GET /shelves/:shelfId/books success response: the shelf's books. */
export const BooksOut = z
  .object({
    books: z.array(BookOut),
  })
  .openapi("BooksOut");
export type BooksOut = z.infer<typeof BooksOut>;

/** DELETE /books/:bookId success response: confirms the book was deleted. */
export const BookDeleteOut = z
  .object({
    deleted: z.boolean().openapi({ example: true }),
  })
  .openapi("BookDeleteOut");
export type BookDeleteOut = z.infer<typeof BookDeleteOut>;
