import request from "supertest";
import { describe, expect, it } from "vitest";

import { ActiveRole } from "../src/generated/prisma/enums.js";
import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { PASSWORD } from "./helpers.js";
import { signUp } from "./sign-up.js";

async function registerSeeker(email = "notes@example.com") {
  const agent = request.agent(app);
  await signUp(agent, "/v1/auth/register/seeker", {
    fullName: "Note Seeker",
    email,
    password: PASSWORD,
  });
  const session = await agent.get("/v1/me").expect(200);
  return { agent, userId: session.body.user.id as string };
}

describe("notifications", () => {
  it("lists newest first with unread count and role scoping", async () => {
    const { agent, userId } = await registerSeeker();
    await prisma.notification.createMany({
      data: [
        {
          userId,
          role: ActiveRole.SEEKER,
          title: "Older",
          message: "Older note",
          createdAt: new Date("2026-01-01T00:00:00Z"),
        },
        {
          userId,
          role: ActiveRole.SEEKER,
          title: "Newer",
          message: "Newer note",
          createdAt: new Date("2026-01-02T00:00:00Z"),
          readAt: new Date("2026-01-02T01:00:00Z"),
        },
        {
          userId,
          role: ActiveRole.EMPLOYER,
          title: "Other role",
          message: "Not for seekers",
          createdAt: new Date("2026-01-03T00:00:00Z"),
        },
      ],
    });

    const list = await agent.get("/v1/me/notifications").expect(200);
    expect(list.body.items.map((item: { title: string }) => item.title)).toEqual([
      "Newer",
      "Older",
    ]);
    expect(list.body.unreadCount).toBe(1);
    expect(list.body.items[0].read).toBe(true);

    const unread = await agent.get("/v1/me/notifications/unread-count").expect(200);
    expect(unread.body).toEqual({ count: 1 });
  });

  it("marks one and all notifications as read", async () => {
    const { agent, userId } = await registerSeeker("read@example.com");
    const first = await prisma.notification.create({
      data: { userId, role: ActiveRole.SEEKER, title: "One", message: "First" },
    });
    await prisma.notification.create({
      data: { userId, role: ActiveRole.SEEKER, title: "Two", message: "Second" },
    });

    const marked = await agent
      .patch(`/v1/me/notifications/${first.id}`)
      .send({ read: true })
      .expect(200);
    expect(marked.body.read).toBe(true);
    const again = await agent
      .patch(`/v1/me/notifications/${first.id}`)
      .send({ read: true })
      .expect(200);
    expect(again.body.read).toBe(true);

    const markedAll = await agent.post("/v1/me/notifications/read-all").expect(200);
    expect(markedAll.body.updated).toBe(1);
    const unread = await agent.get("/v1/me/notifications/unread-count").expect(200);
    expect(unread.body.count).toBe(0);
  });
});

describe("notification preferences", () => {
  it("creates defaults, accepts known events and ignores locked rows", async () => {
    const { agent } = await registerSeeker("prefs@example.com");
    const defaults = await agent.get("/v1/me/notification-preferences").expect(200);
    expect(defaults.body.items).toHaveLength(6);

    const updated = await agent
      .patch("/v1/me/notification-preferences")
      .send({
        preferences: [
          { event: "saved_searches", enabled: true },
          { event: "offers", enabled: false },
        ],
      })
      .expect(200);
    const byEvent = new Map(
      updated.body.items.map((item: { event: string; enabled: boolean }) => [
        item.event,
        item.enabled,
      ]),
    );
    expect(byEvent.get("saved_searches")).toBe(true);
    expect(byEvent.get("offers")).toBe(true);
  });

  it("rejects unknown preference events", async () => {
    const { agent } = await registerSeeker("bad-prefs@example.com");
    const response = await agent
      .patch("/v1/me/notification-preferences")
      .send({ preferences: [{ event: "weekly_digest", enabled: true }] })
      .expect(422);
    expect(response.body.code).toBe("VALIDATION_ERROR");
  });
});
