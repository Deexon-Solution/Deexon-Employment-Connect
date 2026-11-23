export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string;

  constructor(input: { status: number; code: string; message: string; requestId: string }) {
    super(input.message);
    this.name = "ApiError";
    this.status = input.status;
    this.code = input.code;
    this.requestId = input.requestId;
  }
}

type ApiRequestOptions = Omit<RequestInit, "headers"> & { headers?: HeadersInit };

type ApiErrorBody = { code?: string; message?: string; requestId?: string };

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) return response.json();
  return response.text();
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const requestId = headers.get("X-Request-Id") ?? crypto.randomUUID();
  headers.set("X-Request-Id", requestId);
  if (options.body !== undefined && options.body !== null && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });
  const body = await readBody(response);
  if (!response.ok) {
    const errorBody = (body ?? {}) as ApiErrorBody;
    throw new ApiError({
      status: response.status,
      code: errorBody.code ?? `HTTP_${response.status}`,
      message: errorBody.message ?? (response.statusText || "Request failed."),
      requestId: errorBody.requestId ?? requestId,
    });
  }
  return body as T;
}
