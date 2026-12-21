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

/** Brevo's endpoint for sending one transactional email. */
const BREVO_SEND_URL = "https://api.brevo.com/v3/smtp/email";
/** Longest wait for Brevo before giving up, in milliseconds. */
const SEND_TIMEOUT_MS = 10_000;
const TOKEN_PATTERN = /(token=)[^&\s"<]+/gi;

/** Hides one-time tokens so links never appear in logs. */
function redactTokens(value: string): string {
  return value.replace(TOKEN_PATTERN, "$1[redacted]");
}

/** Escapes text so it can sit inside the HTML body. */
function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Builds the HTML body, falling back to the plain text when none is given. */
function htmlFor(message: EmailMessage): string {
  return message.html ?? `<pre style="font-family:inherit">${escapeHtml(message.text)}</pre>`;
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

/** Writes the email to the local `.mail` outbox for testing. */
async function writeToOutbox(message: EmailMessage): Promise<void> {
  const directory = path.resolve(process.cwd(), ".mail");
  await mkdir(directory, { recursive: true });
  const filePath = path.join(directory, fileNameFor(message.subject));
  await writeFile(filePath, htmlFor(message), "utf8");
  logger.info({ to: message.to, subject: message.subject, preview: filePath }, "email saved");
}

/** Sends the email through Brevo's HTTP API (works where email ports are blocked). */
async function sendWithBrevo(message: EmailMessage): Promise<void> {
  const response = await fetch(BREVO_SEND_URL, {
    method: "POST",
    headers: {
      "api-key": env.BREVO_API_KEY ?? "",
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: env.MAIL_FROM_NAME, email: env.MAIL_FROM },
      to: [{ email: message.to }],
      subject: message.subject,
      htmlContent: htmlFor(message),
      textContent: message.text,
    }),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`Brevo refused the email (${response.status}): ${detail}`);
  }
  logger.info({ to: message.to, subject: message.subject }, "email sent");
}

/**
 * Delivers an email with the configured provider; skipped entirely in tests. A failed send
 * is logged rather than thrown, so a mail outage never blocks sign-up or other actions.
 */
export async function sendEmail(message: EmailMessage): Promise<void> {
  if (env.NODE_ENV === "test") {
    return;
  }
  try {
    if (env.MAIL_PROVIDER === "brevo") {
      await sendWithBrevo(message);
    } else {
      await writeToOutbox(message);
    }
  } catch (error) {
    logger.error({ err: error, to: message.to, subject: message.subject }, "email not sent");
  }
  logger.debug({ body: redactTokens(message.text) }, "email body preview");
}
