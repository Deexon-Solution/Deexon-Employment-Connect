import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { signUp } from "./sign-up.js";

const PASSWORD = "Password123!";

/** Builds a valid seeker registration body for the given email. */
function seekerBody(email: string) {
  return {
    email,
    password: PASSWORD,
    fullName: "Session Tester",
    phone: "+2348012345678",
    acceptTerms: true,
    termsAccepted: true,
  };
}

/** Reads the raw session token from a response's cookies. */
function sessionCookie(response: request.Response): string {
  const cookies = response.headers["set-cookie"] as unknown as string[] | undefined;
  const found = cookies?.find((cookie) => cookie.startsWith("dx_session="));
  return found?.split(";")[0] ?? "";
}

describe("session hardening", () => {
  it("marks every API response as not cacheable", async () => {
    const response = await request(app).get("/v1/auth/session").expect(200);
    expect(response.headers["cache-control"]).toBe("no-store");
  });

  it("refuses a signed-in change that carries no CSRF token", async () => {
    await signUp(
      request.agent(app),
      "/v1/auth/register/seeker",
      seekerBody("no-token@example.com"),
    );
    const signedIn = await request(app)
      .post("/v1/auth/sign-in")
      .send({ email: "no-token@example.com", password: PASSWORD })
      .expect(200);

    const refused = await request(app)
      .patch("/v1/me/active-role")
      .set("Cookie", sessionCookie(signedIn))
      .send({ role: "seeker" })
      .expect(403);
    expect(refused.body.code).toBe("CSRF_TOKEN_MISSING");
  });

  it("retires the earlier session when the same browser signs in again", async () => {
    const agent = request.agent(app);
    await signUp(agent, "/v1/auth/register/seeker", seekerBody("again@example.com"));
    const first = await agent
      .post("/v1/auth/sign-in")
      .send({ email: "again@example.com", password: PASSWORD })
      .expect(200);
    const firstCookie = sessionCookie(first);

    await agent
      .post("/v1/auth/sign-in")
      .send({ email: "again@example.com", password: PASSWORD })
      .expect(200);

    const replay = await request(app).get("/v1/auth/session").set("Cookie", firstCookie);
    expect(replay.body.user).toBeNull();
  });
});
