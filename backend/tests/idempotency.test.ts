import { describe, expect, it } from "vitest";

import { prisma } from "../src/lib/prisma.js";
import { completeVacancy, createVerifiedEmployer } from "./helpers.js";

describe("idempotency keys", () => {
  it("replays the stored response for the same key and body", async () => {
    const agent = await createVerifiedEmployer("idempotent@example.com");
    const body = completeVacancy({ title: "Idempotent role" });

    const first = await agent
      .post("/v1/employer/vacancies")
      .set("Idempotency-Key", "key-123")
      .send(body)
      .expect(201);
    const second = await agent
      .post("/v1/employer/vacancies")
      .set("Idempotency-Key", "key-123")
      .send(body)
      .expect(201);

    expect(second.body.id).toBe(first.body.id);
    expect(await prisma.job.count()).toBe(1);
  });

  it("rejects the same key with a different body", async () => {
    const agent = await createVerifiedEmployer("conflict@example.com");
    const body = completeVacancy({ title: "First body" });

    await agent
      .post("/v1/employer/vacancies")
      .set("Idempotency-Key", "key-456")
      .send(body)
      .expect(201);

    const conflict = await agent
      .post("/v1/employer/vacancies")
      .set("Idempotency-Key", "key-456")
      .send({ ...body, title: "Different body" })
      .expect(409);
    expect(conflict.body.code).toBe("IDEMPOTENCY_CONFLICT");
  });

  it("does not cache failures", async () => {
    const agent = await createVerifiedEmployer("retry@example.com");
    const body = completeVacancy({ title: "Retry role" });

    await agent
      .post("/v1/employer/vacancies")
      .set("Idempotency-Key", "key-789")
      .send({ title: 42 })
      .expect(422);

    const retry = await agent
      .post("/v1/employer/vacancies")
      .set("Idempotency-Key", "key-789")
      .send(body)
      .expect(201);
    expect(retry.body.title).toBe("Retry role");
  });

  it("creates a new row when no key is supplied", async () => {
    const agent = await createVerifiedEmployer("no-key@example.com");

    await agent.post("/v1/employer/vacancies").send(completeVacancy()).expect(201);
    await agent.post("/v1/employer/vacancies").send(completeVacancy()).expect(201);
    expect(await prisma.job.count()).toBe(2);
  });
});
