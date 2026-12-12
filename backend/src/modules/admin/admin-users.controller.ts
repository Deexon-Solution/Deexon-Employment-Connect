import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import { disableUser, enableUser, listUsers as listUsersService } from "./admin-users.service.js";
import { adminIdParamSchema, toggleUserSchema, adminUserQuerySchema } from "./admin.schemas.js";

type Auth = { auth?: { user: { id: string } } };

function adminUserId(req: Auth): string {
  if (!req.auth) {
    throw new ValidationError("Sign in to continue.", { session: ["Sign in to continue."] });
  }
  return req.auth.user.id;
}

function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (error) {
    if (error instanceof ZodError) {
      const details: Record<string, string[]> = {};
      for (const issue of error.issues) {
        const key = issue.path.length ? issue.path.map(String).join(".") : "body";
        (details[key] ??= []).push(issue.message);
      }
      throw new ValidationError("The request is invalid.", details);
    }
    throw error;
  }
}

function parseParams<T>(schema: ZodType<T>, input: unknown): T {
  try {
    return schema.parse(input);
  } catch (error) {
    if (error instanceof ZodError) {
      const details: Record<string, string[]> = {};
      for (const issue of error.issues) {
        const key = issue.path.length ? issue.path.map(String).join(".") : "params";
        (details[key] ??= []).push(issue.message);
      }
      throw new ValidationError("The request is invalid.", details);
    }
    throw error;
  }
}

/** Lists and searches users by email, with their roles. */
export const listUsers: RequestHandler = async (req, res) => {
  const query = parseBody(adminUserQuerySchema, req.query);
  const result = await listUsersService({
    search: query.search ?? undefined,
    limit: query.limit,
    cursor: query.cursor,
  });
  res.status(200).json(result);
};

/** Disables an account and revokes its sessions. */
export const disableUserHandler: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(toggleUserSchema, req.body);
  await disableUser({ adminUserId: adminUserId(req), userId: params.id, note: body.note });
  res.status(200).json({ ok: true });
};

/** Enables a disabled account. */
export const enableUserHandler: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(toggleUserSchema, req.body);
  await enableUser({ adminUserId: adminUserId(req), userId: params.id, note: body.note });
  res.status(200).json({ ok: true });
};
