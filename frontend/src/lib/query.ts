import { isNotFoundError } from "./errors";

export function retryUnlessNotFound(failureCount: number, error: unknown) {
  if (isNotFoundError(error)) {
    return false;
  }
  return failureCount < 2;
}
