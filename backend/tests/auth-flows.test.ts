import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { hashToken } from "../src/lib/tokens.js";
import { signUp } from "./sign-up.js";

const PASSWORD = "Password123!";

async function createAccount(email: string) {
  const agent = request.agent(app);
  await signUp(agent, "/v1/auth/register/seeker", {
    fullName: "Token Tester",
    email,
    password: PASSWORD,
  });
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  return { agent, user };
}

async function placeToken(
  userId: string,
  type: "VERIFY_EMAIL" | "RESET_PASSWORD",
  raw: string,
  expiresAt: Date,
) {
  await prisma.emailToken.deleteMany({ where: { userId, type } });
  await prisma.emailToken.create({
    data: { userId, type, tokenHash: hashToken(raw), expiresAt },
  });
}

describe("email verification and password reset", () => {
  it("verifies an email once and rejects expired links", async () => {
    const { user } = await createAccount("verify@example.com");
    const raw = "verify-token-for-the-test-123456";
    await placeToken(user.id, "VERIFY_EMAIL", raw, new Date(Date.now() + 60_000));

    const response = await request(app)
      .post("/v1/auth/email-verification/confirm")
      .send({ token: raw })
      .expect(200);
    expect(response.body.user.emailVerified).toBe(true);

    const reused = await request(app)
      .post("/v1/auth/email-verification/confirm")
      .send({ token: raw })
      .expect(400);
    expect(reused.body.code).toBe("INVALID_TOKEN");

    const expiredToken = "expired-verify-token-123456789";
    await placeToken(user.id, "VERIFY_EMAIL", expiredToken, new Date(Date.now() - 1_000));
    const expired = await request(app)
      .post("/v1/auth/verify-email")
      .send({ token: expiredToken })
      .expect(410);
    expect(expired.body.code).toBe("TOKEN_EXPIRED");
  });

  it("answers resend and forgot requests without leaking accounts", async () => {
    const { user } = await createAccount("resend@example.com");

    await request(app)
      .post("/v1/auth/email-verification/resend")
      .send({ email: "resend@example.com" })
      .expect(202);
    await expect(
      prisma.emailToken.count({ where: { userId: user.id, type: "VERIFY_EMAIL" } }),
    ).resolves.toBe(1);

    await request(app)
      .post("/v1/auth/email-verification/resend")
      .send({ email: "missing@example.com" })
      .expect(202);

    await request(app)
      .post("/v1/auth/password-reset/request")
      .send({ email: "resend@example.com" })
      .expect(202);
    await expect(
      prisma.emailToken.count({ where: { userId: user.id, type: "RESET_PASSWORD" } }),
    ).resolves.toBe(1);

    await request(app)
      .post("/v1/auth/forgot-password")
      .send({ email: "missing@example.com" })
      .expect(202);
  });

  it("resets a password once and revokes existing sessions", async () => {
    const { agent, user } = await createAccount("reset@example.com");
    const raw = "reset-token-for-the-test-1234567";
    await placeToken(user.id, "RESET_PASSWORD", raw, new Date(Date.now() + 60_000));

    await request(app)
      .post("/v1/auth/password-reset/confirm")
      .send({ token: raw, newPassword: "NewPassword123!" })
      .expect(200);

    await agent
      .get("/v1/auth/session")
      .expect(200)
      .expect(({ body }) => {
        expect(body.user).toBeNull();
      });

    await request(app)
      .post("/v1/auth/sign-in")
      .send({ email: "reset@example.com", password: PASSWORD })
      .expect(401);
    await request(app)
      .post("/v1/auth/sign-in")
      .send({ email: "reset@example.com", password: "NewPassword123!" })
      .expect(200);

    await request(app)
      .post("/v1/auth/reset-password")
      .send({ token: raw, newPassword: "AnotherPass123" })
      .expect(400);
  });

  it("changes a password with the current one and signs out other sessions", async () => {
    const { agent } = await createAccount("change@example.com");
    const other = request.agent(app);
    await other
      .post("/v1/auth/sign-in")
      .send({ email: "change@example.com", password: PASSWORD })
      .expect(200);

    const wrong = await agent
      .post("/v1/auth/change-password")
      .send({ currentPassword: "Nope1234", newPassword: "ChangedPass123" })
      .expect(400);
    expect(wrong.body.code).toBe("INVALID_PASSWORD");

    await agent
      .post("/v1/auth/change-password")
      .send({ currentPassword: PASSWORD, newPassword: "ChangedPass123" })
      .expect(200);

    await other
      .get("/v1/auth/session")
      .expect(200)
      .expect(({ body }) => {
        expect(body.user).toBeNull();
      });
    await agent
      .get("/v1/auth/session")
      .expect(200)
      .expect(({ body }) => {
        expect(body.user.email).toBe("change@example.com");
      });
  });

  it("requires a matching CSRF token and a trusted origin", async () => {
    const csrf = await request(app).get("/v1/auth/csrf").expect(200);
    const cookie = csrf.headers["set-cookie"]?.[0]?.split(";")[0] ?? "";

    const blocked = await request(app)
      .post("/v1/auth/sign-in")
      .set("Cookie", cookie)
      .send({ email: "nobody@example.com", password: PASSWORD })
      .expect(403);
    expect(blocked.body.code).toBe("CSRF_TOKEN_MISSING");

    const mismatched = await request(app)
      .post("/v1/auth/sign-in")
      .set("Cookie", cookie)
      .set("X-CSRF-Token", "not-the-token")
      .send({ email: "nobody@example.com", password: PASSWORD })
      .expect(403);
    expect(mismatched.body.code).toBe("CSRF_TOKEN_INVALID");

    await request(app)
      .post("/v1/auth/sign-in")
      .set("Cookie", cookie)
      .set("X-CSRF-Token", csrf.body.csrfToken)
      .send({ email: "nobody@example.com", password: PASSWORD })
      .expect(401);

    await request(app)
      .post("/v1/auth/sign-in")
      .set("Origin", "http://evil.example")
      .send({ email: "nobody@example.com", password: PASSWORD })
      .expect(403);
  });
});
