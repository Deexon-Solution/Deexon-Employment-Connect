import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import { sendContactMessage } from "./contact.service.js";
import { contactSchema } from "./contact.schemas.js";

/** Validates a request body against a Zod schema, converting failures to a 422. */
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

/** Accepts a contact message, validates it, sends it to support and returns ok. */
export const sendContact: RequestHandler = async (req, res) => {
  const input = parseBody(contactSchema, req.body);
  await sendContactMessage(input);
  res.status(200).json({ ok: true });
};
