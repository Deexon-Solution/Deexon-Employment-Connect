import type { ZodType } from "zod";
import { NotFoundError } from "@/lib/errors";

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

type ApiErrorDetails = Record<string, string[]>;

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string;
  readonly details?: ApiErrorDetails;

  constructor(input: {
    status: number;
    code: string;
    message: string;
    requestId: string;
    details?: ApiErrorDetails;
  }) {
    super(input.message);
    this.name = "ApiError";
    this.status = input.status;
    this.code = input.code;
    this.requestId = input.requestId;
    this.details = input.details;
  }
}

type ApiRequestOptions = Omit<RequestInit, "headers"> & { headers?: HeadersInit };

type ApiErrorBody = {
  code?: string;
  message?: string;
  requestId?: string;
  details?: ApiErrorDetails;
};

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
  schema?: ZodType<T>,
): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();
  const headers = new Headers(options.headers);
  const requestId = headers.get("X-Request-Id") ?? crypto.randomUUID();
  headers.set("X-Request-Id", requestId);
  if (options.body !== undefined && options.body !== null && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (!["GET", "HEAD", "OPTIONS"].includes(method) && !headers.has("Idempotency-Key")) {
    headers.set("Idempotency-Key", crypto.randomUUID());
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
    credentials: typeof window === "undefined" ? "omit" : "include",
  });
  const body = await readBody(response);

  if (!response.ok) {
    const errorBody = (body ?? {}) as ApiErrorBody;
    const message = errorBody.message ?? (response.statusText || "Request failed.");
    if (response.status === 404) {
      throw new NotFoundError(message);
    }
    throw new ApiError({
      status: response.status,
      code: errorBody.code ?? `HTTP_${response.status}`,
      message,
      requestId: errorBody.requestId ?? requestId,
      details: errorBody.details,
    });
  }

  if (!schema) {
    return body as T;
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError({
      status: response.status,
      code: "INVALID_RESPONSE",
      message: "The server returned an unexpected response.",
      requestId,
      details: Object.fromEntries(
        Object.entries(parsed.error.flatten().fieldErrors).filter(
          (entry): entry is [string, string[]] => Array.isArray(entry[1]),
        ),
      ),
    });
  }
  return parsed.data;
}
