/**
 * Handlers for the Auth component: POST /auth/signup.
 */
import { Router } from "express";

import { ApiErrorOut, SignupIn, SignupOut } from "../api-models.js";
import { EmailAlreadyRegisteredError, signup } from "../auth/service.js";
import { ERR_EMAIL_ALREADY_REGISTERED, ERR_VALIDATION } from "../errors.js";
import { registry } from "../openapi.js";

export const router = Router();

/** Create an account with email and password; returns an opaque session token on success. */
registry.registerPath({
  method: "post",
  path: "/auth/signup",
  operationId: "post_auth_signup",
  summary: "Create an account with email and password; returns an opaque session token on success.",
  request: {
    body: { content: { "application/json": { schema: SignupIn } } },
  },
  responses: {
    201: {
      description: "Account created",
      content: { "application/json": { schema: SignupOut } },
    },
    400: {
      description: ERR_VALIDATION.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
    409: {
      description: ERR_EMAIL_ALREADY_REGISTERED.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
  },
});
router.post("/auth/signup", (req, res) => {
  const parsed = SignupIn.safeParse(req.body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? ERR_VALIDATION.message;
    res.status(ERR_VALIDATION.status).json({ code: ERR_VALIDATION.code, message });
    return;
  }

  signup(parsed.data)
    .then((result) => {
      res.status(201).json(result);
    })
    .catch((error: unknown) => {
      if (error instanceof EmailAlreadyRegisteredError) {
        res.status(ERR_EMAIL_ALREADY_REGISTERED.status).json({
          code: ERR_EMAIL_ALREADY_REGISTERED.code,
          message: ERR_EMAIL_ALREADY_REGISTERED.message,
        });
        return;
      }
      throw error;
    });
});
