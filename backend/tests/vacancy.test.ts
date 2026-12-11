import { describe, expect, it } from "vitest";

import {
  completeVacancy,
  createLiveVacancy,
  createVerifiedEmployer,
  registerEmployer,
} from "./helpers.js";

describe("employer vacancies", () => {
  it("creates and edits a draft, then validates it on submit", async () => {
    const agent = await createVerifiedEmployer("drafts@example.com");

    const created = await agent
      .post("/v1/employer/vacancies")
      .send({ title: "Draft role" })
      .expect(201);
    expect(created.body).toMatchObject({
      title: "Draft role",
      moderationStatus: "DRAFT",
      status: "DRAFT",
    });

    const updated = await agent
      .patch(`/v1/employer/vacancies/${created.body.id}`)
      .send({ location: "Abuja" })
      .expect(200);
    expect(updated.body).toMatchObject({
      location: "Abuja",
      draftInput: { title: "Draft role", location: "Abuja" },
    });

    const incomplete = await agent
      .post(`/v1/employer/vacancies/${created.body.id}/submit`)
      .expect(422);
    expect(incomplete.body.code).toBe("VALIDATION_ERROR");
  });

  it("submits a complete draft, goes live through dev moderation and closes", async () => {
    const agent = await createVerifiedEmployer("flow@example.com");

    const created = await agent.post("/v1/employer/vacancies").send(completeVacancy()).expect(201);
    const submitted = await agent
      .post(`/v1/employer/vacancies/${created.body.id}/submit`)
      .expect(200);
    expect(submitted.body.moderationStatus).toBe("PENDING_REVIEW");
    expect(submitted.body.accommodation).toMatchObject({ provided: true, sharing: "shared" });

    const live = await createLiveVacancy(agent, { title: "Live role" });
    expect(live.moderationStatus).toBe("LIVE");

    const closed = await agent
      .post(`/v1/employer/vacancies/${live.id as string}/close`)
      .expect(200);
    expect(closed.body.moderationStatus).toBe("CLOSED");

    const conflict = await agent
      .post(`/v1/employer/vacancies/${live.id as string}/close`)
      .expect(409);
    expect(conflict.body.code).toBe("CONFLICT");
  });

  it("blocks submission until the business is verified", async () => {
    const agent = await registerEmployer("unverified@example.com");
    const created = await agent.post("/v1/employer/vacancies").send(completeVacancy()).expect(201);

    const blocked = await agent
      .post(`/v1/employer/vacancies/${created.body.id}/submit`)
      .expect(409);
    expect(blocked.body.code).toBe("CONFLICT");
  });

  it("duplicates a vacancy as a new draft without applicants", async () => {
    const agent = await createVerifiedEmployer("duplicate@example.com");
    const live = await createLiveVacancy(agent);

    const copy = await agent
      .post(`/v1/employer/vacancies/${live.id as string}/duplicate`)
      .expect(200);
    expect(copy.body).toMatchObject({ moderationStatus: "DRAFT", title: `${live.title} (copy)` });
    expect(copy.body.id).not.toBe(live.id);
  });

  it("filters the list by moderation status and scopes jobs to the owner", async () => {
    const owner = await createVerifiedEmployer("owner@example.com");
    const live = await createLiveVacancy(owner);
    await owner.post("/v1/employer/vacancies").send({ title: "Second draft" }).expect(201);

    const drafts = await owner.get("/v1/employer/vacancies?status=DRAFT").expect(200);
    expect(drafts.body.items).toHaveLength(1);
    expect(drafts.body.items[0].moderationStatus).toBe("DRAFT");

    const other = await createVerifiedEmployer("other@example.com");
    await other.get(`/v1/employer/vacancies/${live.id as string}`).expect(404);

    const denied = await other.get(`/v1/employer/vacancies/${live.id as string}`);
    expect(denied.body.code).toBe("NOT_FOUND");
  });
});
