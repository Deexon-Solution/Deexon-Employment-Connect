import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { app } from "../src/app.js";
import { errorHandler } from "../src/middleware/error-handler.js";
import { notFoundHandler } from "../src/middleware/not-found.js";
import { requestId } from "../src/middleware/request-id.js";
import { validate } from "../src/middleware/validate.js";

const echoSchema = z.object({ name: z.string().min(1, "Name is required.") });

const testApp = express();
testApp.use(requestId);
testApp.use(express.json());
testApp.post("/echo", validate(echoSchema), (req, res) => {
  const body = req.body as { name: string };
  res.status(200).json({ name: body.name });
});
testApp.use(notFoundHandler);
testApp.use(errorHandler);

describe("error format", () => {
  it("returns 404 in the shared error shape", async () => {
    const response = await request(app).get("/v1/this-route-does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      code: "NOT_FOUND",
      message: expect.any(String),
      requestId: expect.any(String),
    });
  });

  it("keeps a caller-supplied request id", async () => {
    const response = await request(app)
      .get("/v1/this-route-does-not-exist")
      .set("X-Request-Id", "test-request-id");

    expect(response.status).toBe(404);
    expect(response.body.requestId).toBe("test-request-id");
    expect(response.headers["x-request-id"]).toBe("test-request-id");
  });

  it("returns 422 VALIDATION_ERROR with field details", async () => {
    const response = await request(testApp).post("/echo").send({ name: "" });

    expect(response.status).toBe(422);
    expect(response.body).toMatchObject({
      code: "VALIDATION_ERROR",
      message: expect.any(String),
      requestId: expect.any(String),
      details: { name: ["Name is required."] },
    });
  });

  it("accepts a valid body", async () => {
    const response = await request(testApp).post("/echo").send({ name: "Ada" });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ name: "Ada" });
  });

  it("returns 422 for malformed JSON bodies", async () => {
    const response = await request(app)
      .post("/v1/auth/login")
      .set("Content-Type", "application/json")
      .send("{ this is not json");

    expect(response.status).toBe(422);
    expect(response.body).toMatchObject({
      code: "VALIDATION_ERROR",
      details: { body: [expect.any(String)] },
    });
  });

  it("returns SESSION_EXPIRED when a stale cookie is sent", async () => {
    const response = await request(app).get("/v1/me").set("Cookie", "dx_session=stale-token-value");

    expect(response.status).toBe(401);
    expect(response.body.code).toBe("SESSION_EXPIRED");
  });
});
