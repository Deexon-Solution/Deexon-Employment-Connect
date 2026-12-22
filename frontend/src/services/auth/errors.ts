/** Thrown by sign-in when the account has not verified its email address yet. */
export class EmailNotVerifiedError extends Error {
  constructor() {
    super("Verify your email address before signing in. Check your inbox for the link.");
    this.name = "EmailNotVerifiedError";
  }
}
