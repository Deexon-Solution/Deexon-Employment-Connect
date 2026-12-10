import request from "supertest";
import { describe, expect, it, vi } from "vitest";

const { queryRaw } = vi.hoisted(() => ({ queryRaw: vi.fn() }));

vi.mock("../src/lib/prisma.js", () => ({
  prisma: { $queryRaw: queryRaw },
}));

import { app } from "../src/app.js";

describe("GET /v1/health", () => {
  it("returns 200 when the database answers", async () => {
    queryRaw.mockResolvedValueOnce([{ "?column?": 1 }]);

    const response = await request(app).get("/v1/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok", db: "ok" });
    expect(response.headers["x-request-id"]).toBeTruthy();
  });

  it("returns 503 when the database is down", async () => {
    queryRaw.mockRejectedValueOnce(new Error("connection refused"));

    const response = await request(app).get("/v1/health");

    expect(response.status).toBe(503);
    expect(response.body).toEqual({ status: "error", db: "down" });
  });
});
