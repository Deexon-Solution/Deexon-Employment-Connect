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
