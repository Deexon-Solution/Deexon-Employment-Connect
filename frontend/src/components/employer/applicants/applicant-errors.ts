/** Reads a readable message from an unknown applicant action failure. */
export function getActionErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}
