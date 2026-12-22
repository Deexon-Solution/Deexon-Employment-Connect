import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { hashToken } from "../src/lib/tokens.js";
import { signUp } from "./sign-up.js";

const PASSWORD = "Password123!";

function seekerBody(email: string) {
  return { fullName: "Test Seeker", email, password: PASSWORD };
}

describe("accounts and sessions", () => {
  it("registers a seeker without signing them in until the email is verified", async () => {
    const agent = request.agent(app);
    const response = await agent
      .post("/v1/auth/register/seeker")
      .send(seekerBody("seeker-one@example.com"))
      .expect(201);

    expect(response.body.user).toMatchObject({
      email: "seeker-one@example.com",
      roles: ["seeker"],
      activeRole: "seeker",
      emailVerified: false,
    });
    expect(response.body.verificationRequired).toBe(true);
    expect(response.body.user.seekerProfile.fullName).toBe("Test Seeker");
    const cookies = (response.headers["set-cookie"] as unknown as string[] | undefined) ?? [];
    expect(cookies.some((cookie) => /^dx_session=[^;]+/.test(cookie))).toBe(false);

    const session = await agent.get("/v1/auth/session").expect(200);
    expect(session.body.user).toBeNull();
  });

  it("refuses sign-in until the email is verified, then allows it", async () => {
    await request(app)
      .post("/v1/auth/register/seeker")
      .send(seekerBody("unverified@example.com"))
      .expect(201);

    const wrong = await request(app)
      .post("/v1/auth/sign-in")
      .send({ email: "unverified@example.com", password: "WrongPass1" })
      .expect(401);
    expect(wrong.body.code).toBe("INVALID_CREDENTIALS");

    const blocked = await request(app)
      .post("/v1/auth/sign-in")
      .send({ email: "unverified@example.com", password: PASSWORD })
      .expect(403);
    expect(blocked.body.code).toBe("EMAIL_NOT_VERIFIED");

    const user = await prisma.user.findUniqueOrThrow({
      where: { email: "unverified@example.com" },
    });
    const raw = "verify-token-for-sign-in-test";
    await prisma.emailToken.create({
      data: {
        userId: user.id,
        type: "VERIFY_EMAIL",
        tokenHash: hashToken(raw),
        expiresAt: new Date(Date.now() + 60_000),
      },
    });
    await request(app).post("/v1/auth/email-verification/confirm").send({ token: raw }).expect(200);

    const allowed = await request(app)
      .post("/v1/auth/sign-in")
      .send({ email: "unverified@example.com", password: PASSWORD })
      .expect(200);
    expect(allowed.body.user.emailVerified).toBe(true);
  });

  it("drops an existing session once the account is no longer verified", async () => {
    const agent = request.agent(app);
    await signUp(agent, "/v1/auth/register/seeker", seekerBody("drop@example.com"));
    await agent.get("/v1/me").expect(200);

    await prisma.user.update({
      where: { email: "drop@example.com" },
      data: { emailVerifiedAt: null },
    });
    const after = await agent.get("/v1/auth/session").expect(200);
    expect(after.body.user).toBeNull();
  });

  it("registers an employer with a draft profile and rejects duplicate email", async () => {
    const agent = request.agent(app);
    const response = await agent
      .post("/v1/auth/register")
      .send({
        role: "employer",
        businessName: "Acme Care",
        email: "employer-one@example.com",
        password: PASSWORD,
      })
      .expect(201);

    expect(response.body.user).toMatchObject({
      roles: ["employer"],
      activeRole: "employer",
      pendingBusinessName: "Acme Care",
    });
    expect(response.body.user.employerProfileId).toBeTruthy();

    const duplicate = await request(app)
      .post("/v1/auth/register/seeker")
      .send(seekerBody("employer-one@example.com"))
      .expect(409);
    expect(duplicate.body.code).toBe("EMAIL_TAKEN");
  });

  it("rejects admin self-registration", async () => {
    const response = await request(app)
      .post("/v1/auth/register")
      .send({ role: "admin", email: "admin@example.com", password: PASSWORD })
      .expect(422);

    expect(response.body.code).toBe("VALIDATION_ERROR");
  });

  it("signs in with correct credentials and rejects bad ones", async () => {
    const agent = request.agent(app);
    await signUp(agent, "/v1/auth/register/seeker", seekerBody("login@example.com"));
    await agent.post("/v1/auth/sign-out").expect(200);

    const bad = await request(app)
      .post("/v1/auth/sign-in")
      .send({ email: "login@example.com", password: "WrongPass1" })
      .expect(401);
    expect(bad.body.code).toBe("INVALID_CREDENTIALS");

    const good = await request(app)
      .post("/v1/auth/login")
      .send({ email: "login@example.com", password: PASSWORD })
      .expect(200);
    expect(good.body.user.email).toBe("login@example.com");
  });

  it("requires a session for /me and revokes it on sign-out", async () => {
    const anonymous = await request(app).get("/v1/auth/me").expect(401);
    expect(anonymous.body.code).toBe("AUTH_REQUIRED");

    const agent = request.agent(app);
    await signUp(agent, "/v1/auth/register/seeker", seekerBody("signed-out@example.com"));
    await agent
      .get("/v1/me")
      .expect(200)
      .expect(({ body }) => {
        expect(body.user.email).toBe("signed-out@example.com");
      });

    await agent.post("/v1/auth/logout").expect(200);
    await agent
      .get("/v1/auth/session")
      .expect(200)
      .expect(({ body }) => {
        expect(body.user).toBeNull();
      });
  });

  it("only switches to roles the account owns", async () => {
    const agent = request.agent(app);
    await signUp(agent, "/v1/auth/register/seeker", seekerBody("switch@example.com"));

    const denied = await agent.patch("/v1/me/active-role").send({ role: "employer" }).expect(403);
    expect(denied.body.code).toBe("ROLE_NOT_ALLOWED");

    await agent.post("/v1/me/roles").send({ role: "employer" }).expect(200);
    const switched = await agent.patch("/v1/me/active-role").send({ role: "employer" }).expect(200);
    expect(switched.body.user).toMatchObject({
      activeRole: "employer",
      roles: ["seeker", "employer"],
    });
    expect(switched.body.user.pendingBusinessName).toBeTruthy();
  });
});
