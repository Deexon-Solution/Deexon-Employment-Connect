import { apiFor } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { AuthOperations, AuthProviderComponent } from "./types";

export { useAuth } from "./context";
export { EmailNotVerifiedError } from "./errors";
export { DEMO_PASSWORD, DUPLICATE_EMAIL_MESSAGE } from "./types";
export type * from "./types";

export const AuthProvider: AuthProviderComponent = apiFor("auth")
  ? http.HttpAuthProvider
  : mock.MockAuthProvider;
export const requestPasswordReset: AuthOperations["requestPasswordReset"] = apiFor("auth")
  ? http.requestPasswordReset
  : mock.requestPasswordReset;
export const resetPassword: AuthOperations["resetPassword"] = apiFor("auth")
  ? http.resetPassword
  : mock.resetPassword;
export const verifyEmail: AuthOperations["verifyEmail"] = apiFor("auth")
  ? http.verifyEmail
  : mock.verifyEmail;
export const resendVerification: AuthOperations["resendVerification"] = apiFor("auth")
  ? http.resendVerification
  : mock.resendVerification;
