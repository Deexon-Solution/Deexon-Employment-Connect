import { z } from "zod";

/** Body accepted by the contact form endpoint. */
export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120, "Name is too long."),
  email: z.string().trim().email("Enter a valid email address."),
  topic: z.enum(["job-seeker-help", "employer-help", "report", "privacy-request", "other"]),
  message: z
    .string()
    .trim()
    .min(10, "Your message is too short.")
    .max(3000, "Your message is too long."),
});

/** Parsed contact message body. */
export type ContactMessage = z.infer<typeof contactSchema>;
