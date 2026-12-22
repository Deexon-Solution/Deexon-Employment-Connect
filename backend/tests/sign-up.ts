import type request from "supertest";

import { prisma } from "../src/lib/prisma.js";

type Agent = ReturnType<typeof request.agent>;

/**
 * Signs up through the API, marks the email verified (standing in for the emailed link),
 * then signs in, so the agent holds a session the way a real verified user would.
 */
export async function signUp(
  agent: Agent,
  path: string,
  body: { email: string; password: string } & Record<string, unknown>,
): Promise<request.Response> {
  const response = await agent.post(path).send(body).expect(201);
  await prisma.user.update({
    where: { email: body.email.trim().toLowerCase() },
    data: { emailVerifiedAt: new Date() },
  });
  await agent
    .post("/v1/auth/sign-in")
    .send({ email: body.email, password: body.password })
    .expect(200);
  return response;
}
