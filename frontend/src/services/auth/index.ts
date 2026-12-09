import { USE_MOCKS } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { AuthOperations, AuthProviderComponent } from "./types";

export { useAuth } from "./context";
export { DEMO_PASSWORD, DUPLICATE_EMAIL_MESSAGE } from "./types";
export type * from "./types";

export const AuthProvider: AuthProviderComponent = USE_MOCKS
  ? mock.MockAuthProvider
  : http.HttpAuthProvider;
export const requestPasswordReset: AuthOperations["requestPasswordReset"] = USE_MOCKS
  ? mock.requestPasswordReset
  : http.requestPasswordReset;
export const resetPassword: AuthOperations["resetPassword"] = USE_MOCKS
  ? mock.resetPassword
  : http.resetPassword;
export const verifyEmail: AuthOperations["verifyEmail"] = USE_MOCKS
  ? mock.verifyEmail
  : http.verifyEmail;
export const resendVerification: AuthOperations["resendVerification"] = USE_MOCKS
  ? mock.resendVerification
  : http.resendVerification;
