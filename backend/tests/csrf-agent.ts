import request from "supertest";

/** Token the test clients send, the same way the website echoes its CSRF cookie. */
export const TEST_CSRF_TOKEN = "test-csrf-token";

const UNSAFE_METHODS = ["post", "put", "patch", "delete"] as const;

type AgentMethod = (url: string) => request.Test;

/**
 * Makes every test client behave like the website: each unsafe request carries the CSRF
 * cookie and the matching header. A test can still override either to check refusals.
 */
export function sendCsrfFromTestAgents(): void {
  const prototype = (request.agent as unknown as { prototype: Record<string, AgentMethod> })
    .prototype;
  for (const method of UNSAFE_METHODS) {
    const original = prototype[method];
    if (!original) {
      continue;
    }
    prototype[method] = function (this: unknown, url: string) {
      return original
        .call(this, url)
        .set("Cookie", `dx_csrf=${TEST_CSRF_TOKEN}`)
        .set("X-CSRF-Token", TEST_CSRF_TOKEN);
    };
  }
}
