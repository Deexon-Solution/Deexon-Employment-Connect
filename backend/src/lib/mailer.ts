import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { env } from "../config/env.js";
import { logger } from "./logger.js";

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

const TOKEN_PATTERN = /(token=)[^&\s"<]+/gi;

function redactTokens(value: string): string {
  return value.replace(TOKEN_PATTERN, "$1[redacted]");
}

/** Builds a filesystem-safe, timestamped filename from an email subject. */
function fileNameFor(subject: string): string {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const slug = subject
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${stamp}-${slug || "email"}.html`;
}

/** Delivers an email through the local `.mail` outbox; skipped entirely in tests. */
export async function sendEmail(message: EmailMessage): Promise<void> {
  if (env.NODE_ENV === "test") {
    return;
  }

  const body = message.html ?? `<pre>${message.text}</pre>`;
  const directory = path.resolve(process.cwd(), ".mail");
  await mkdir(directory, { recursive: true });
  const filePath = path.join(directory, fileNameFor(message.subject));
  await writeFile(filePath, body, "utf8");

  logger.info(
    { to: message.to, subject: message.subject, preview: filePath },
    "email queued for local delivery",
  );
  logger.debug({ body: redactTokens(message.text) }, "email body preview");
}
