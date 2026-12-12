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
    super({ status: 422, code: "VALIDATION_ERROR", message, details });
  }
}

export class UnauthenticatedError extends AppError {
  constructor(message = "Sign in to continue.") {
    super({ status: 401, code: "AUTH_REQUIRED", message });
  }
}

export class SessionExpiredError extends AppError {
  constructor(message = "Your session has expired. Sign in again.") {
    super({ status: 401, code: "SESSION_EXPIRED", message });
  }
}

export class InvalidCredentialsError extends AppError {
  constructor() {
    super({ status: 401, code: "INVALID_CREDENTIALS", message: "Email or password is incorrect." });
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have access to this resource.") {
    super({ status: 403, code: "FORBIDDEN", message });
  }
}

export class RoleNotAllowedError extends AppError {
  constructor(message = "This action is not allowed for your role.") {
    super({ status: 403, code: "ROLE_NOT_ALLOWED", message });
  }
}

export class EmailNotVerifiedError extends AppError {
  constructor(message = "Verify your email address to continue.") {
    super({ status: 403, code: "EMAIL_NOT_VERIFIED", message });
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

export class EmailTakenError extends AppError {
  constructor() {
    super({
      status: 409,
      code: "EMAIL_TAKEN",
      message: "An account with this email already exists.",
    });
  }
}

export class ConflictError extends AppError {
  constructor(message = "The request conflicts with the current state.", details?: ErrorDetails) {
    super({ status: 409, code: "CONFLICT", message, details });
  }
}

export class IdempotencyConflictError extends AppError {
  constructor() {
    super({
      status: 409,
      code: "IDEMPOTENCY_CONFLICT",
      message: "This key was already used with a different request body.",
    });
  }
}

/** The seeker's profile is missing information required to apply. */
export class ProfileIncompleteError extends AppError {
  constructor(message = "Complete your profile before applying.", details?: ErrorDetails) {
    super({ status: 422, code: "PROFILE_INCOMPLETE", message, details });
  }
}

/** The vacancy is not open for applications. */
export class VacancyClosedError extends AppError {
  constructor(message = "This vacancy is no longer accepting applications.") {
    super({ status: 409, code: "VACANCY_CLOSED", message });
  }
}

/** The seeker is trying to apply to a vacancy owned by their own employer. */
export class OwnVacancyError extends AppError {
  constructor(message = "You cannot apply to your own employer's vacancy.") {
    super({ status: 409, code: "OWN_VACANCY", message });
  }
}

/** The seeker has already applied to this vacancy. */
export class DuplicateApplicationError extends AppError {
  constructor(message = "You have already applied to this vacancy.") {
    super({ status: 409, code: "DUPLICATE_APPLICATION", message });
  }
}

/** The requested status move is not allowed from the application's current status. */
export class InvalidStateTransitionError extends AppError {
  constructor(
    message = "This application cannot move to the requested status.",
    details?: ErrorDetails,
  ) {
    super({ status: 409, code: "INVALID_STATE_TRANSITION", message, details });
  }
}
