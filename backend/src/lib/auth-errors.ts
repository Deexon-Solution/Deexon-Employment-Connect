import { AppError } from "./app-error.js";

/** Thrown when a request has no valid session. */
export class UnauthenticatedError extends AppError {
  constructor(message = "Sign in to continue.") {
    super({ status: 401, code: "AUTH_REQUIRED", message });
  }
}

/** Thrown when a supplied session token is stale or revoked. */
export class SessionExpiredError extends AppError {
  constructor(message = "Your session has expired. Sign in again.") {
    super({ status: 401, code: "SESSION_EXPIRED", message });
  }
}

/** Thrown when an email and password pair does not match an active account. */
export class InvalidCredentialsError extends AppError {
  constructor() {
    super({ status: 401, code: "INVALID_CREDENTIALS", message: "Email or password is incorrect." });
  }
}

/** Thrown when the signed-in user may not access a resource. */
export class ForbiddenError extends AppError {
  constructor(message = "You do not have access to this resource.") {
    super({ status: 403, code: "FORBIDDEN", message });
  }
}

/** Thrown when an unsafe request carries no CSRF token. */
export class CsrfMissingError extends AppError {
  constructor() {
    super({ status: 403, code: "CSRF_TOKEN_MISSING", message: "A valid CSRF token is required." });
  }
}

/** Thrown when an unsafe request carries a CSRF token that does not match its cookie. */
export class CsrfInvalidError extends AppError {
  constructor() {
    super({ status: 403, code: "CSRF_TOKEN_INVALID", message: "A valid CSRF token is required." });
  }
}

/** Thrown when the signed-in user's active role may not perform an action. */
export class RoleNotAllowedError extends AppError {
  constructor(message = "This action is not allowed for your role.") {
    super({ status: 403, code: "ROLE_NOT_ALLOWED", message });
  }
}

/** Thrown when an action requires a verified email address. */
export class EmailNotVerifiedError extends AppError {
  constructor(message = "Verify your email address to continue.") {
    super({ status: 403, code: "EMAIL_NOT_VERIFIED", message });
  }
}

/** Thrown when an email token is malformed or has already been used. */
export class InvalidTokenError extends AppError {
  constructor() {
    super({
      status: 400,
      code: "INVALID_TOKEN",
      message: "This link is invalid or has already been used.",
    });
  }
}

/** Thrown when an email token has passed its expiry date. */
export class TokenExpiredError extends AppError {
  constructor() {
    super({
      status: 410,
      code: "TOKEN_EXPIRED",
      message: "This link has expired. Request a new one.",
    });
  }
}

/** Thrown when a caller exceeds a rate limit. */
export class RateLimitedError extends AppError {
  constructor() {
    super({ status: 429, code: "RATE_LIMITED", message: "Too many attempts. Try again later." });
  }
}

/** Thrown when registration uses an email that already has an account. */
export class EmailTakenError extends AppError {
  constructor() {
    super({
      status: 409,
      code: "EMAIL_TAKEN",
      message: "An account with this email already exists.",
    });
  }
}
