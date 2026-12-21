import { env } from "../../config/env.js";
import { sendEmail } from "../../lib/mailer.js";
import { contactSchema, type ContactMessage } from "./contact.schemas.js";

export type ContactResult = { ok: true };

const SUPPORT_TOPIC_SUBJECTS: Record<string, string> = {
  "job-seeker-help": "Job seeker help",
  "employer-help": "Employer help",
  report: "Report a listing",
  "privacy-request": "Privacy request",
  other: "Other",
};

/** Validates and sends a contact message to the support address through the mailer. */
export async function sendContactMessage(input: ContactMessage): Promise<ContactResult> {
  const message = contactSchema.parse(input);
  const subject = SUPPORT_TOPIC_SUBJECTS[message.topic];
  await sendEmail({
    to: env.SUPPORT_EMAIL ?? env.MAIL_FROM ?? "support@example.com",
    subject: `DX Connect contact: ${subject}`,
    text: `From: ${message.name} <${message.email}>\nTopic: ${message.topic}\n\n${message.message}`,
  });
  return { ok: true };
}
