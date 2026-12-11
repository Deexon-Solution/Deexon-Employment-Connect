import { z } from "zod";

const phone = z.string().regex(/^(\+234|0)[789]\d{9}$/, "Enter a valid Nigerian phone number.");

/** Business setup form accepted by `PUT /v1/employer/me`; also used to prefill the profile. */
export const businessSetupSchema = z.object({
  businessName: z.string().trim().min(1, "Enter your business name."),
  registrationNumber: z.string().trim().optional(),
  industry: z.string().trim().min(1, "Choose your industry."),
  description: z
    .string()
    .trim()
    .min(1, "Describe what your business does.")
    .max(600, "Use up to 600 characters."),
  address: z.string().trim().min(1, "Enter your business address."),
  city: z.string().trim().min(1, "Enter your city."),
  state: z.string().trim().min(1, "Choose your state."),
  contactName: z.string().trim().min(1, "Enter the contact person's name."),
  contactPhone: phone,
  contactEmail: z.email({ error: "Enter a valid contact email address." }),
  website: z
    .url({ protocol: /^https?$/, error: "Enter a valid website URL." })
    .or(z.literal(""))
    .optional(),
});

/** Parsed business setup body passed from the controller to the service. */
export type BusinessSetupBody = z.infer<typeof businessSetupSchema>;

/** Multipart document metadata; the file itself carries the size and MIME type. */
export const employerDocumentMetaSchema = z.object({
  name: z.string().trim().min(1, "Choose a document."),
  kind: z.enum(["CAC_CERTIFICATE", "ID", "OTHER"]),
});

/** Metadata-only document payload used by the contract's JSON request. */
export const employerDocumentJsonSchema = employerDocumentMetaSchema.extend({
  size: z
    .number()
    .int()
    .positive("Choose a file that isn't empty.")
    .max(5_000_000, "Choose a file up to 5 MB."),
});

/** Route param for a single verification document. */
export const employerDocumentParamSchema = z.object({
  id: z.string().min(1, "Provide a document id."),
});
