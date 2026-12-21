import { Router } from "express";

import {
  forgotPasswordLimiter,
  loginIpLimiter,
  loginLimiter,
  registerLimiter,
  resendLimiter,
} from "../../middleware/rate-limit.js";
import { requireAuth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { getCsrfToken, getSession, register, signIn, signOut } from "./auth.controller.js";
import {
  addRole,
  changePassword,
  requestReset,
  resetPassword,
  resendVerification,
  setActiveRole,
  verifyEmail,
} from "./auth-account.controller.js";
import {
  activeRoleSchema,
  addRoleSchema,
  changePasswordSchema,
  registerSchema,
  requestPasswordResetSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  seekerRegisterSchema,
  signInSchema,
  verifyEmailSchema,
} from "./auth.schemas.js";

/** Router for registration, sign-in, session, email and password flows. */
export const authRouter = Router();

authRouter.get("/csrf", getCsrfToken);
authRouter.get("/session", getSession);

authRouter.post(
  ["/sign-in", "/login"],
  loginIpLimiter,
  loginLimiter,
  validate(signInSchema),
  signIn,
);
authRouter.post(["/sign-out", "/logout"], signOut);
authRouter.post("/register/seeker", registerLimiter, validate(seekerRegisterSchema), register);
authRouter.post(
  ["/register", "/register/employer"],
  registerLimiter,
  validate(registerSchema),
  register,
);

authRouter.post(
  ["/email-verification/confirm", "/verify-email"],
  validate(verifyEmailSchema),
  verifyEmail,
);
authRouter.post(
  ["/email-verification/resend", "/verify-email/resend"],
  resendLimiter,
  validate(resendVerificationSchema),
  resendVerification,
);
authRouter.post(
  ["/password-reset/request", "/forgot-password"],
  forgotPasswordLimiter,
  validate(requestPasswordResetSchema),
  requestReset,
);
authRouter.post(
  ["/password-reset/confirm", "/reset-password"],
  validate(resetPasswordSchema),
  resetPassword,
);

authRouter.get("/me", requireAuth, getSession);
authRouter.post(["/switch-role"], requireAuth, validate(activeRoleSchema), setActiveRole);
authRouter.post("/roles", requireAuth, validate(addRoleSchema), addRole);
authRouter.post("/change-password", requireAuth, validate(changePasswordSchema), changePassword);
