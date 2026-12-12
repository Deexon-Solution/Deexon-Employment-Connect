import { AppError, type ErrorDetails } from "./app-error.js";

/** Thrown when a write conflicts with the resource's current state. */
export class ConflictError extends AppError {
  constructor(message = "The request conflicts with the current state.", details?: ErrorDetails) {
    super({ status: 409, code: "CONFLICT", message, details });
  }
}

/** Thrown when an idempotency key was reused with a different request body. */
export class IdempotencyConflictError extends AppError {
  constructor() {
    super({
      status: 409,
      code: "IDEMPOTENCY_CONFLICT",
      message: "This key was already used with a different request body.",
    });
  }
}

/** Thrown when the seeker profile is missing information required to apply. */
export class ProfileIncompleteError extends AppError {
  constructor(message = "Complete your profile before applying.", details?: ErrorDetails) {
    super({ status: 422, code: "PROFILE_INCOMPLETE", message, details });
  }
}

/** Thrown when a vacancy is not open for applications. */
export class VacancyClosedError extends AppError {
  constructor(message = "This vacancy is no longer accepting applications.") {
    super({ status: 409, code: "VACANCY_CLOSED", message });
  }
}

/** Thrown when a seeker applies to a vacancy owned by their own employer. */
export class OwnVacancyError extends AppError {
  constructor(message = "You cannot apply to your own employer's vacancy.") {
    super({ status: 409, code: "OWN_VACANCY", message });
  }
}

/** Thrown when a seeker has already applied to a vacancy. */
export class DuplicateApplicationError extends AppError {
  constructor(message = "You have already applied to this vacancy.") {
    super({ status: 409, code: "DUPLICATE_APPLICATION", message });
  }
}

/** Thrown when an application cannot move to the requested status from its current one. */
export class InvalidStateTransitionError extends AppError {
  constructor(
    message = "This application cannot move to the requested status.",
    details?: ErrorDetails,
  ) {
    super({ status: 409, code: "INVALID_STATE_TRANSITION", message, details });
  }
}
