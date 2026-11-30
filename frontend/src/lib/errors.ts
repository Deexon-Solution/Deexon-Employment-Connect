export class NotFoundError extends Error {
  constructor(message = "The requested item could not be found.") {
    super(message);
    this.name = "NotFoundError";
  }
}

export function isNotFoundError(error: unknown): error is NotFoundError {
  return error instanceof NotFoundError;
}
