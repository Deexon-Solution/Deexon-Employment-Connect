import type { ZodType } from "zod";
import { NotFoundError } from "@/lib/errors";

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

/**
 * Where a request goes. In the browser an empty base means "this site", which forwards /v1 to
 * the API. On the website's own server there is no "this site", so it calls the API directly.
 */
function requestBase() {
  if (API_BASE_URL || typeof window !== "undefined") {
    return API_BASE_URL;
  }
  return (process.env.API_PROXY_URL ?? "").replace(/\/$/, "");
}
export const REQUEST_TIMEOUT_MS = 15_000;

type ApiErrorDetails = Record<string, string[]>;

// CSRF token is fetched once and retried after a 403 CSRF error.
let csrfToken: string | null = null;
let csrfPromise: Promise<string | null> | null = null;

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

/**
 * Tells whether a request body is JSON: a pre-serialised string or a plain object.
 * Form data, URL params and blobs set their own content type.
 */
function isJsonBody(body: unknown): boolean {
  if (typeof body === "string") {
    return true;
  }
  return (
    body !== null &&
    typeof body === "object" &&
    !(body instanceof FormData) &&
    !(body instanceof URLSearchParams) &&
    !(body instanceof Blob)
  );
}

/** Fetches the CSRF token from the backend, caching it for reuse. */
async function fetchCsrfToken(): Promise<string | null> {
  if (csrfToken !== null) {
    return csrfToken;
  }
  if (csrfPromise) {
    return csrfPromise;
  }
  csrfPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/v1/auth/csrf`, {
        method: "GET",
        credentials: typeof window === "undefined" ? "omit" : "include",
        cache: "no-store",
      });
      if (!response.ok) {
        csrfToken = null;
        return null;
      }
      const body = (await response.json()) as { csrfToken?: string };
      csrfToken = body.csrfToken ?? null;
      return csrfToken;
    } catch {
      csrfToken = null;
      return null;
    } finally {
      csrfPromise = null;
    }
  })();
  return csrfPromise;
}

/** Invalidates the cached CSRF token so it is refetched on the next request. */
function invalidateCsrfToken() {
  csrfToken = null;
  csrfPromise = null;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
  schema?: ZodType<T>,
): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();
  const isNonGet = !["GET", "HEAD", "OPTIONS"].includes(method);
  const headers = new Headers(options.headers);
  const requestId = headers.get("X-Request-Id") ?? crypto.randomUUID();
  headers.set("X-Request-Id", requestId);

  if (isNonGet) {
    if (!headers.has("Idempotency-Key")) {
      headers.set("Idempotency-Key", crypto.randomUUID());
    }
    const token = await fetchCsrfToken();
    if (token) {
      headers.set("X-CSRF-Token", token);
    }
  }

  const isJson = isJsonBody(options.body);
  if (
    options.body !== undefined &&
    options.body !== null &&
    isJson &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${requestBase()}${path}`, {
      ...options,
      headers,
      cache: "no-store",
      credentials: typeof window === "undefined" ? "omit" : "include",
      signal: controller.signal,
    });
    const body = await readBody(response);

    if (!response.ok) {
      const errorBody = (body ?? {}) as ApiErrorBody;
      const message = errorBody.message ?? (response.statusText || "Request failed.");
      if (response.status === 404) {
        throw new NotFoundError(message);
      }
      // Retry once with a fresh CSRF token on CSRF-related 403s.
      if (
        response.status === 403 &&
        isNonGet &&
        (errorBody.code === "CSRF_TOKEN_MISSING" || errorBody.code === "CSRF_TOKEN_INVALID")
      ) {
        invalidateCsrfToken();
        const retried = await apiRequest(
          path,
          { ...options, headers: new Headers(options.headers) },
          schema,
        );
        return retried;
      }
      throw new ApiError({
        status: response.status,
        code: errorBody.code ?? `HTTP_${response.status}`,
        message,
        requestId: errorBody.requestId ?? requestId,
        details: errorBody.details,
      });
    }

    if (response.status === 401) {
      const errorBody = (body ?? {}) as ApiErrorBody;
      if (errorBody.code === "AUTH_REQUIRED" || errorBody.code === "SESSION_EXPIRED") {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("auth:session-expired"));
        }
      }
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
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof NotFoundError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError({
        status: 0,
        code: "NETWORK_ERROR",
        message: "Can't reach DX Connect. Check your connection and try again.",
        requestId,
      });
    }
    throw new ApiError({
      status: 0,
      code: "NETWORK_ERROR",
      message: "Can't reach DX Connect. Check your connection and try again.",
      requestId,
    });
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}
