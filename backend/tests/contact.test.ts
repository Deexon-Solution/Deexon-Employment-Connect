import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";

describe("contact form", () => {
  it("accepts a valid message and returns ok", async () => {
    const response = await request(app)
      .post("/v1/contact")
      .send({
        name: "Ada Obi",
        email: "ada@example.com",
        topic: "job-seeker-help",
        message: "I need help with my profile and applications.",
      })
      .expect(200);
    expect(response.body).toEqual({ ok: true });
  });

  it("returns 422 with field details for invalid input", async () => {
    const response = await request(app)
      .post("/v1/contact")
      .send({ name: "", email: "not-email", topic: "other", message: "short" })
      .expect(422);
    expect(response.body.code).toBe("VALIDATION_ERROR");
    expect(response.body.details.name).toBeDefined();
    expect(response.body.details.email).toBeDefined();
    expect(response.body.details.message).toBeDefined();
  });

  it("rejects an unknown topic", async () => {
    const response = await request(app)
      .post("/v1/contact")
      .send({
        name: "Ada",
        email: "ada@example.com",
        topic: "complaint",
        message: "A longer message here.",
      })
      .expect(422);
    expect(response.body.code).toBe("VALIDATION_ERROR");
    expect(response.body.details.topic).toBeDefined();
  });
});
