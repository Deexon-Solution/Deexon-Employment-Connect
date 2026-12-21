import { describe, expect, it } from "vitest";

import { lagosMoment, lagosParts } from "../src/lib/lagos-time.js";
import { prisma } from "../src/lib/prisma.js";
import { confirmedPlacement, shortlistedApplication } from "./pipeline-helpers.js";

describe("Lagos time", () => {
  it("stores 10:00 in Lagos as 09:00 UTC and reads it back", () => {
    const moment = lagosMoment("2026-12-23", "10:00");
    expect(moment.toISOString()).toBe("2026-12-23T09:00:00.000Z");
    expect(lagosParts(moment)).toEqual({ date: "2026-12-23", time: "10:00" });
    expect(lagosParts(new Date("2026-12-23T23:30:00Z"))).toEqual({
      date: "2026-12-24",
      time: "00:30",
    });
  });
});

describe("seeker screens against the API", () => {
  it("lists applications with the full vacancy the job pages use", async () => {
    const { seeker } = await shortlistedApplication();
    const response = await seeker.get("/v1/me/applications").expect(200);
    const vacancy = response.body.items[0].vacancy;
    expect(vacancy.category).toBe("Technology");
    expect(vacancy.accommodation.provided).toBe(true);
    expect(vacancy.skills.length).toBeGreaterThan(0);
    expect(vacancy.employer.verificationStatus).toBe("VERIFIED");
  });

  it("lists the offer and placement on each application", async () => {
    const { seeker, applicationId } = await confirmedPlacement();
    const response = await seeker.get("/v1/me/applications").expect(200);
    const placed = response.body.items.find((item: { id: string }) => item.id === applicationId);
    expect(placed.offer.role).toBe("Frontend Developer");
    expect(placed.placement).toMatchObject({ confirmed: true });
    expect(placed.placement.confirmedAt).toBeTruthy();
  });

  it("names the business on the seeker's own reviews", async () => {
    const { seeker } = await confirmedPlacement();
    const reviewable = await seeker.get("/v1/me/reviews/reviewable-placements").expect(200);
    await seeker
      .post("/v1/me/reviews")
      .send({
        placementId: reviewable.body.items[0].id,
        rating: 5,
        comment: "Clear communication and a smooth start.",
      })
      .expect(201);
    const mine = await seeker.get("/v1/me/reviews").expect(200);
    expect(mine.body.items[0].employerName).toBe("Acme Care");
  });

  it("keeps worker reviews out of the business's public rating", async () => {
    const { employer } = await confirmedPlacement();
    const reviewable = await employer.get("/v1/employer/reviews/reviewable-placements").expect(200);
    const placementId = reviewable.body.items[0].application.placement.id;
    await employer
      .post("/v1/employer/reviews")
      .send({ placementId, rating: 1, comment: "Late on two days.", performance: "Slow start." })
      .expect(201);
    const business = await employer.get("/v1/employer/me").expect(200);
    const stored = await prisma.employer.findUniqueOrThrow({ where: { id: business.body.id } });
    expect(stored.reviewCount).toBe(0);
    const publicReviews = await employer
      .get(`/v1/employers/${business.body.id}/reviews`)
      .expect(200);
    expect(publicReviews.body.items).toHaveLength(0);
  });

  it("keeps seeker and employer notification settings apart for one person", async () => {
    const { seeker } = await shortlistedApplication();
    const user = await seeker.get("/v1/me").expect(200);
    await prisma.notificationPreference.create({
      data: { userId: user.body.user.id, event: "NEW_APPLICANT", label: "New applicants" },
    });
    const response = await seeker.get("/v1/me/notification-preferences").expect(200);
    const events = response.body.items.map((item: { event: string }) => item.event);
    expect(events).not.toContain("NEW_APPLICANT");
    expect(events).toContain("email_verification");
  });

  it("answers a double-clicked review with one 201 and one 409, never 500", async () => {
    const { seeker } = await confirmedPlacement();
    const reviewable = await seeker.get("/v1/me/reviews/reviewable-placements").expect(200);
    const body = {
      placementId: reviewable.body.items[0].id,
      rating: 4,
      comment: "Good team and the room was ready.",
    };
    const statuses = (
      await Promise.all([
        seeker.post("/v1/me/reviews").send(body),
        seeker.post("/v1/me/reviews").send(body),
      ])
    )
      .map((response) => response.status)
      .sort();
    expect(statuses).toEqual([201, 409]);
  });
});
