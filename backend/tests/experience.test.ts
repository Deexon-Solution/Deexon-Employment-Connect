import { describe, expect, it } from "vitest";

import { prisma } from "../src/lib/prisma.js";
import {
  completeEmployer,
  completeSeekerProfile,
  createLiveVacancy,
  registerEmployer,
  registerSeeker,
  verifyEmail,
} from "./pipeline-helpers.js";

const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");

const bookkeeper = {
  title: "Bookkeeper",
  organisation: "Okafor & Sons Trading",
  field: "Finance",
  startMonth: "2021-03",
  endMonth: "2024-02",
  description: "Kept daily sales records and monthly accounts.",
};

describe("experience history", () => {
  it("adds, lists, edits and removes entries; dates are optional", async () => {
    const seeker = await registerSeeker("exp-crud@example.com");
    const informal = await seeker
      .post("/v1/me/experience")
      .send({
        title: "Hair styling",
        organisation: "Self-employed",
        description: "Braids and weaves.",
      })
      .expect(201);
    expect(informal.body).toMatchObject({ startMonth: "", endMonth: "", field: "" });
    const job = await seeker.post("/v1/me/experience").send(bookkeeper).expect(201);

    const list = await seeker.get("/v1/me/experience").expect(200);
    expect(list.body.items.map((item: { id: string }) => item.id)).toEqual([
      job.body.id,
      informal.body.id,
    ]);

    const edited = await seeker
      .patch(`/v1/me/experience/${job.body.id}`)
      .send({ ...bookkeeper, endMonth: "", isCurrent: true })
      .expect(200);
    expect(edited.body).toMatchObject({ isCurrent: true, endMonth: "" });

    await seeker.delete(`/v1/me/experience/${informal.body.id}`).expect(204);
    expect((await seeker.get("/v1/me/experience").expect(200)).body.items).toHaveLength(1);
  });

  it("checks required fields and the dates", async () => {
    const seeker = await registerSeeker("exp-rules@example.com");
    const missing = await seeker
      .post("/v1/me/experience")
      .send({ title: "", organisation: "", description: "" })
      .expect(422);
    expect(Object.keys(missing.body.details)).toEqual(
      expect.arrayContaining(["title", "organisation", "description"]),
    );
    await seeker
      .post("/v1/me/experience")
      .send({ ...bookkeeper, endMonth: "2019-01" })
      .expect(422);
  });

  it("keeps several documents with their entry and deletes them with it", async () => {
    const seeker = await registerSeeker("exp-docs@example.com");
    const entry = await seeker.post("/v1/me/experience").send(bookkeeper).expect(201);
    for (const name of ["reference.pdf", "sample.pdf"]) {
      await seeker
        .post("/v1/me/documents")
        .field("name", name)
        .field("kind", "CV")
        .field("experienceEntryId", entry.body.id)
        .attach("file", PDF, { filename: name, contentType: "application/pdf" })
        .expect(201);
    }
    const profile = await seeker.get("/v1/me/seeker-profile").expect(200);
    expect(profile.body.documents).toHaveLength(0);
    expect(profile.body.experienceHistory[0].documents).toHaveLength(2);
    expect(profile.body.experienceHistory[0].documents[0].type).toBe("CERTIFICATE");

    await seeker.delete(`/v1/me/experience/${entry.body.id}`).expect(204);
    expect(
      await prisma.document.count({ where: { name: { in: ["reference.pdf", "sample.pdf"] } } }),
    ).toBe(0);
  });

  it("refuses a file attached to two entries or to someone else's entry", async () => {
    const owner = await registerSeeker("exp-owner@example.com");
    const other = await registerSeeker("exp-other@example.com");
    const entry = await owner.post("/v1/me/experience").send(bookkeeper).expect(201);
    await other
      .post("/v1/me/documents")
      .field("name", "x.pdf")
      .field("kind", "CERTIFICATE")
      .field("experienceEntryId", entry.body.id)
      .attach("file", PDF, { filename: "x.pdf", contentType: "application/pdf" })
      .expect(404);
    await owner
      .post("/v1/me/documents")
      .field("name", "x.pdf")
      .field("kind", "CERTIFICATE")
      .field("experienceEntryId", entry.body.id)
      .field("educationEntryId", "anything")
      .attach("file", PDF, { filename: "x.pdf", contentType: "application/pdf" })
      .expect(422);
  });

  it("shows experience and its documents to the employer", async () => {
    const employer = await registerEmployer("exp-emp@example.com");
    await verifyEmail(employer, "exp-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);
    const seeker = await registerSeeker("exp-applicant@example.com");
    await verifyEmail(seeker, "exp-applicant@example.com");
    await completeSeekerProfile(seeker, "exp-applicant@example.com");
    const entry = await seeker.post("/v1/me/experience").send(bookkeeper).expect(201);
    await seeker
      .post("/v1/me/documents")
      .field("name", "reference.pdf")
      .field("kind", "CERTIFICATE")
      .field("experienceEntryId", entry.body.id)
      .attach("file", PDF, { filename: "reference.pdf", contentType: "application/pdf" })
      .expect(201);
    const applied = await seeker
      .post("/v1/applications")
      .send({ vacancyId: vacancy.id })
      .expect(201);

    const applicant = await employer
      .get(`/v1/employer/applications/${applied.body.id}`)
      .expect(200);
    const history = applicant.body.seeker.experienceHistory;
    expect(history[0]).toMatchObject({
      title: "Bookkeeper",
      organisation: bookkeeper.organisation,
    });
    expect(history[0].documents[0].url).toMatch(/^\/v1\/files\//);
  });
});
