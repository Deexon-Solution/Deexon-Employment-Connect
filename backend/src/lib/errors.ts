export type ErrorDetails = Record<string, string[]>;

export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: ErrorDetails;

  constructor(input: { status: number; code: string; message: string; details?: ErrorDetails }) {
    super(input.message);
    this.name = "AppError";
    this.status = input.status;
    this.code = input.code;
    this.details = input.details;
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found.") {
    super({ status: 404, code: "NOT_FOUND", message });
  }
}

export class ValidationError extends AppError {
  constructor(message = "The request is invalid.", details?: ErrorDetails) {
    super({ status: 400, code: "VALIDATION_ERROR", message, details });
  }
}

export class UnauthenticatedError extends AppError {
  constructor(message = "Sign in to continue.") {
    super({ status: 401, code: "UNAUTHENTICATED", message });
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have access to this resource.") {
    super({ status: 403, code: "FORBIDDEN", message });
  }
}

export class InvalidCredentialsError extends AppError {
  constructor() {
    super({ status: 401, code: "INVALID_CREDENTIALS", message: "Email or password is incorrect." });
  }
}

export class EmailTakenError extends AppError {
  constructor() {
    super({
      status: 409,
      code: "EMAIL_TAKEN",
      message: "An account with this email already exists.",
    });
  }
}

export class InvalidTokenError extends AppError {
  constructor() {
    super({
      status: 400,
      code: "INVALID_TOKEN",
      message: "This link is invalid or has already been used.",
    });
  }
}

export class TokenExpiredError extends AppError {
  constructor() {
    super({
      status: 410,
      code: "TOKEN_EXPIRED",
      message: "This link has expired. Request a new one.",
    });
  }
}

export class RateLimitedError extends AppError {
  constructor() {
    super({ status: 429, code: "RATE_LIMITED", message: "Too many attempts. Try again later." });
  }
}
