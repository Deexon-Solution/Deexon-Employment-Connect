import { ValidationError } from "./errors.js";

/** Cursor metadata returned with every list response. */
export type PageInfo = { nextCursor: string | null; hasMore: boolean; total?: number };

/** A single page of results with opaque cursor metadata. */
export type Page<T> = { items: T[]; pageInfo: PageInfo };

export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

/**
 * Validates a list `limit`, applying the default of 20 and rejecting values outside 1–100.
 * @throws ValidationError when the limit is not an integer in range.
 */
export function parseLimit(input: number | undefined): number {
  const limit = input ?? DEFAULT_LIMIT;
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    throw new ValidationError(`Limit must be an integer between 1 and ${MAX_LIMIT}.`, {
      limit: [`Limit must be an integer between 1 and ${MAX_LIMIT}.`],
    });
  }
  return limit;
}

/** Encodes an array offset as an opaque, base64url cursor. */
export function encodeCursor(offset: number): string {
  return Buffer.from(JSON.stringify({ offset })).toString("base64url");
}

/** Decodes an opaque cursor back into an array offset, defaulting to the first page. */
export function decodeCursor(cursor: string | null | undefined): number {
  if (!cursor) {
    return 0;
  }
  try {
    const parsed: unknown = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"));
    if (typeof parsed !== "object" || parsed === null) {
      return 0;
    }
    const offset = (parsed as { offset?: unknown }).offset;
    return typeof offset === "number" && Number.isInteger(offset) && offset >= 0 ? offset : 0;
  } catch {
    return 0;
  }
}

/**
 * Slices an already-sorted array into a page and builds its cursor metadata.
 * The caller is responsible for a stable sort that ends with an id tiebreak.
 */
export function paginate<T>(items: T[], limit: number, offset: number): Page<T> {
  const total = items.length;
  const page = items.slice(offset, offset + limit);
  const hasMore = offset + limit < total;
  return {
    items: page,
    pageInfo: {
      nextCursor: hasMore ? encodeCursor(offset + limit) : null,
      hasMore,
      total,
    },
  };
}
