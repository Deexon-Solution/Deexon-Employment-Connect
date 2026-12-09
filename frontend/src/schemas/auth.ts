import { z } from "zod";
const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .regex(/[A-Z]/, "Include an uppercase letter.")
  .regex(/[a-z]/, "Include a lowercase letter.")
  .regex(/\d/, "Include a number.");
const signUpFields = {
  fullName: z.string().min(2, "Enter your full name."),
  email: z.string().email("Enter a valid email address."),
  phone: z.string().regex(/^(\+234|0)[789]\d{9}$/, "Enter a valid Nigerian phone number."),
  password: passwordSchema,
  terms: z.boolean().refine((value) => value, "You must accept the Terms and Privacy Policy."),
};
export const seekerSignUpSchema = z.object(signUpFields);
export const employerSignUpSchema = z.object({
  businessName: z.string().min(2, "Enter your business name."),
  ...signUpFields,
});
export const signInSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});
export const requestPasswordResetSchema = z.object({
  email: z.string().email("Enter a valid email address."),
});
export const resetPasswordSchema = z
  .object({ newPassword: passwordSchema, confirmPassword: z.string() })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });
