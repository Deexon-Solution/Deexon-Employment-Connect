/**
 * Error details keyed by the request field that failed.
 * Validation details hold string arrays; conflicts may attach the current resource.
 */
export type ErrorDetails = Record<string, unknown>;

/** Base class for every expected API failure, carrying its HTTP status and error code. */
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

/** Thrown when a requested resource does not exist or is not visible to the caller. */
export class NotFoundError extends AppError {
  constructor(message = "Resource not found.") {
    super({ status: 404, code: "NOT_FOUND", message });
  }
}

/** Thrown when a request body, query or params fail validation. */
export class ValidationError extends AppError {
  constructor(message = "The request is invalid.", details?: ErrorDetails) {
    super({ status: 422, code: "VALIDATION_ERROR", message, details });
  }
}
