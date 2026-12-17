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
