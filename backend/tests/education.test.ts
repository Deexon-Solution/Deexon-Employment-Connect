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

const university = {
  institution: "University of Nigeria, Nsukka",
  qualification: "B.Sc. Computer Science",
  location: "Nsukka, Enugu",
  startMonth: "2018-10",
  endMonth: "2022-09",
  details: "Second class upper.",
};

describe("education history", () => {
  it("adds, lists, edits and removes entries, most recent first", async () => {
    const seeker = await registerSeeker("edu-crud@example.com");
    const school = await seeker
      .post("/v1/me/education")
      .send({
        ...university,
        institution: "Christ the King College",
        qualification: "SSCE",
        location: "Onitsha",
        startMonth: "2012-09",
        endMonth: "2018-06",
      })
      .expect(201);
    const uni = await seeker.post("/v1/me/education").send(university).expect(201);
    expect(uni.body).toMatchObject({
      startMonth: "2018-10",
      endMonth: "2022-09",
      isCurrent: false,
    });

    const list = await seeker.get("/v1/me/education").expect(200);
    expect(list.body.items.map((item: { id: string }) => item.id)).toEqual([
      uni.body.id,
      school.body.id,
    ]);

    const edited = await seeker
      .patch(`/v1/me/education/${uni.body.id}`)
      .send({ ...university, endMonth: "", isCurrent: true })
      .expect(200);
    expect(edited.body).toMatchObject({ isCurrent: true, endMonth: "" });

    await seeker.delete(`/v1/me/education/${school.body.id}`).expect(204);
    const after = await seeker.get("/v1/me/education").expect(200);
    expect(after.body.items).toHaveLength(1);
  });

  it("checks the dates", async () => {
    const seeker = await registerSeeker("edu-dates@example.com");
    const noEnd = await seeker
      .post("/v1/me/education")
      .send({ ...university, endMonth: "" })
      .expect(422);
    expect(noEnd.body.details.endMonth).toBeTruthy();

    const backwards = await seeker
      .post("/v1/me/education")
      .send({ ...university, endMonth: "2017-01" })
      .expect(422);
    expect(backwards.body.details.endMonth).toBeTruthy();

    await seeker
      .post("/v1/me/education")
      .send({ ...university, institution: "" })
      .expect(422);
  });

  it("keeps certificates with their entry and deletes them with it", async () => {
    const seeker = await registerSeeker("edu-docs@example.com");
    const entry = await seeker.post("/v1/me/education").send(university).expect(201);
    await seeker
      .post("/v1/me/documents")
      .field("name", "degree.pdf")
      .field("kind", "CV")
      .field("educationEntryId", entry.body.id)
      .attach("file", PDF, { filename: "degree.pdf", contentType: "application/pdf" })
      .expect(201);

    const profile = await seeker.get("/v1/me/seeker-profile").expect(200);
    expect(profile.body.documents).toHaveLength(0);
    expect(profile.body.educationHistory[0].documents).toMatchObject([
      { name: "degree.pdf", type: "CERTIFICATE" },
    ]);

    await seeker.delete(`/v1/me/education/${entry.body.id}`).expect(204);
    expect(await prisma.document.count({ where: { name: "degree.pdf" } })).toBe(0);
  });

  it("does not let one seeker touch another's entry", async () => {
    const owner = await registerSeeker("edu-owner@example.com");
    const other = await registerSeeker("edu-other@example.com");
    const entry = await owner.post("/v1/me/education").send(university).expect(201);

    await other.patch(`/v1/me/education/${entry.body.id}`).send(university).expect(404);
    await other.delete(`/v1/me/education/${entry.body.id}`).expect(404);
    await other
      .post("/v1/me/documents")
      .field("name", "x.pdf")
      .field("kind", "CERTIFICATE")
      .field("educationEntryId", entry.body.id)
      .attach("file", PDF, { filename: "x.pdf", contentType: "application/pdf" })
      .expect(404);
  });

  it("shows the education history and its documents to the employer", async () => {
    const employer = await registerEmployer("edu-emp@example.com");
    await verifyEmail(employer, "edu-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);

    const seeker = await registerSeeker("edu-applicant@example.com");
    await verifyEmail(seeker, "edu-applicant@example.com");
    await completeSeekerProfile(seeker, "edu-applicant@example.com");
    const entry = await seeker.post("/v1/me/education").send(university).expect(201);
    await seeker
      .post("/v1/me/documents")
      .field("name", "transcript.pdf")
      .field("kind", "CERTIFICATE")
      .field("educationEntryId", entry.body.id)
      .attach("file", PDF, { filename: "transcript.pdf", contentType: "application/pdf" })
      .expect(201);
    const applied = await seeker
      .post("/v1/applications")
      .send({ vacancyId: vacancy.id })
      .expect(201);

    const applicant = await employer
      .get(`/v1/employer/applications/${applied.body.id}`)
      .expect(200);
    const history = applicant.body.seeker.educationHistory;
    expect(history[0]).toMatchObject({
      institution: university.institution,
      qualification: university.qualification,
      startMonth: "2018-10",
      endMonth: "2022-09",
    });
    expect(history[0].documents[0].name).toBe("transcript.pdf");
    expect(history[0].documents[0].url).toMatch(/^\/v1\/files\//);
    expect(
      applicant.body.seeker.documents.some((d: { name: string }) => d.name === "transcript.pdf"),
    ).toBe(false);
  });
});
