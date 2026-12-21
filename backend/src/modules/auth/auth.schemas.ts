import { z } from "zod";

const email = z.email("Enter a valid email address.");

export const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .regex(/[A-Z]/, "Include an uppercase letter.")
  .regex(/[a-z]/, "Include a lowercase letter.")
  .regex(/\d/, "Include a number.");

const roleInput = z
  .enum(["seeker", "employer", "admin", "SEEKER", "EMPLOYER", "ADMIN"])
  .transform((value) => value.toLowerCase() as "seeker" | "employer" | "admin");

const nameFields = {
  fullName: z.string().min(2, "Enter your full name.").optional(),
  name: z.string().min(2, "Enter your full name.").optional(),
  phone: z.string().min(7).optional(),
  acceptTerms: z.boolean().optional(),
};

export const seekerRegisterSchema = z
  .object({ email, password, ...nameFields })
  .refine((value) => Boolean(value.fullName ?? value.name), {
    path: ["fullName"],
    message: "Enter your full name.",
  });

export const registerSchema = z
  .object({
    role: roleInput,
    email,
    password,
    businessName: z.string().min(2, "Enter your business name.").optional(),
    ...nameFields,
  })
  .superRefine((value, ctx) => {
    if (value.role === "admin") {
      ctx.addIssue({
        code: "custom",
        path: ["role"],
        message: "Admin accounts cannot be self-registered.",
      });
    }
    if (value.role === "employer" && !value.businessName) {
      ctx.addIssue({
        code: "custom",
        path: ["businessName"],
        message: "Enter your business name.",
      });
    }
    if (value.role === "seeker" && !value.fullName && !value.name) {
      ctx.addIssue({
        code: "custom",
        path: ["fullName"],
        message: "Enter your full name.",
      });
    }
  });

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const requestPasswordResetSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10, "Enter the token from your email."),
    newPassword: password.optional(),
    password: password.optional(),
  })
  .refine((value) => Boolean(value.newPassword ?? value.password), {
    path: ["newPassword"],
    message: "Enter a new password.",
  });

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password."),
  newPassword: password,
});

export const verifyEmailSchema = z.object({
  token: z.string().min(10, "Enter the token from your email."),
});

export const resendVerificationSchema = z.object({ email: email.optional() });

export const activeRoleSchema = z.object({ role: roleInput });

export const addRoleSchema = z
  .object({
    role: roleInput,
    fullName: z.string().min(2).optional(),
    businessName: z.string().min(2).optional(),
  })
  .refine((value) => value.role !== "admin", {
    path: ["role"],
    message: "Admin access cannot be added here.",
  });
