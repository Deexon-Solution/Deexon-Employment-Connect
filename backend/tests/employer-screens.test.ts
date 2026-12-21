import { describe, expect, it } from "vitest";

import { prisma } from "../src/lib/prisma.js";
import { lagosDateIn, offerMade, shortlistedApplication } from "./pipeline-helpers.js";

describe("employer screens", () => {
  it("schedules an interview from a plain date and a Lagos time", async () => {
    const { employer, applicationId } = await shortlistedApplication();
    const date = lagosDateIn(2);
    const response = await employer
      .put(`/v1/employer/applications/${applicationId}/interview`)
      .send({ date, time: "10:00", mode: "VIDEO", notes: "" })
      .expect(200);
    expect(response.body.application.interview).toEqual({
      date,
      time: "10:00",
      mode: "VIDEO",
      notes: "",
    });
    const stored = await prisma.interview.findUniqueOrThrow({ where: { applicationId } });
    expect(stored.scheduledAt.toISOString()).toBe(`${date}T09:00:00.000Z`);

    const list = await employer.get("/v1/employer/applications/interviews").expect(200);
    expect(list.body.items).toHaveLength(1);
    expect(list.body.items[0].application.interview.time).toBe("10:00");
    expect(list.body.items[0].seeker.profileId).toBeTruthy();
    expect(list.body.items[0].seeker.documents[0]).toMatchObject({ type: "CV", name: "CV.pdf" });
    expect(list.body.items[0].application.vacancy.accommodation.provided).toBe(true);
  });

  it("refuses an interview time that is not HH:mm", async () => {
    const { employer, applicationId } = await shortlistedApplication();
    const response = await employer
      .put(`/v1/employer/applications/${applicationId}/interview`)
      .send({ date: lagosDateIn(2), time: "ten", mode: "VIDEO", notes: "" })
      .expect(422);
    expect(response.body.details.time).toBeDefined();
  });

  it("returns placements with confirmations and confirms twice safely", async () => {
    const { employer, seeker, applicationId } = await shortlistedApplication();
    await offerMade(employer, applicationId);
    await seeker.post(`/v1/me/applications/${applicationId}/offer/accept`).expect(200);

    const first = await employer
      .post(`/v1/employer/applications/${applicationId}/placement/confirm`)
      .expect(200);
    expect(first.body.confirmations).toEqual({ employer: true, seeker: false });
    expect(first.body.seeker.fullName).toBeTruthy();
    const again = await employer
      .post(`/v1/employer/applications/${applicationId}/placement/confirm`)
      .expect(200);
    expect(again.body.confirmations.employer).toBe(true);

    const list = await employer.get("/v1/employer/applications/placements").expect(200);
    expect(list.body.items[0].application.placement).toBeDefined();
    expect(list.body.pageInfo.total).toBe(1);
  });

  it("counts the dashboard over the employer's data", async () => {
    const { employer, applicationId } = await shortlistedApplication();
    await offerMade(employer, applicationId);
    const response = await employer.get("/v1/employer/dashboard").expect(200);
    expect(response.body.counts).toEqual({
      liveJobs: 1,
      inReview: 0,
      newApplicants: 0,
      interviewsThisWeek: 0,
      offersWaiting: 1,
      placementsToConfirm: 0,
    });
    expect(response.body.attention).toContainEqual({
      kind: "offers_waiting",
      label: "1 offer waiting for a response",
      href: "/employer/offers",
    });
  });

  it("saves notification preferences and checks every choice", async () => {
    const { employer } = await shortlistedApplication();
    const start = await employer.get("/v1/employer/me/notification-preferences").expect(200);
    expect(start.body.map((item: { event: string }) => item.event)).toEqual([
      "NEW_APPLICANT",
      "OFFER_ANSWERED",
      "INTERVIEW_REMINDER",
      "PLACEMENT_CONFIRMED",
    ]);
    expect(start.body.every((item: { enabled: boolean }) => item.enabled)).toBe(true);

    const choices = start.body.map((item: { event: string }) => ({
      event: item.event,
      enabled: item.event !== "NEW_APPLICANT",
    }));
    const saved = await employer
      .put("/v1/employer/me/notification-preferences")
      .send(choices)
      .expect(200);
    expect(saved.body[0]).toMatchObject({ event: "NEW_APPLICANT", enabled: false });
    await employer.put("/v1/employer/me/notification-preferences").send(choices).expect(200);

    await employer
      .put("/v1/employer/me/notification-preferences")
      .send([...choices, { event: "SOMETHING_ELSE", enabled: true }])
      .expect(422);
    await employer
      .put("/v1/employer/me/notification-preferences")
      .send(choices.slice(1))
      .expect(422);
  });
});
