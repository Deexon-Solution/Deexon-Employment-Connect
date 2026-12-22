import type { ComponentType, ReactNode } from "react";
import type { ActiveRole, User } from "@/types";

export const DUPLICATE_EMAIL_MESSAGE =
  "An account with this email already exists. Sign in instead.";

export const DEMO_PASSWORD = "Password123!";

export type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  toastMessage: string;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => void;
  setActiveRole: (role: ActiveRole) => void;
  markEmailVerified: () => void;
  registerSeeker: (input: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<boolean>;
  registerEmployer: (input: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    businessName: string;
  }) => Promise<boolean>;
  addRole: (role: "seeker" | "employer") => Promise<void>;
};

export type TokenResult = { ok: true; user?: User } | { ok: false; reason: "expired" };

export type AuthOperations = {
  requestPasswordReset: (email: string) => Promise<{ ok: true }>;
  resetPassword: (token: string, newPassword: string) => Promise<TokenResult>;
  verifyEmail: (token: string) => Promise<TokenResult>;
  /** Sends a fresh link; pass the email when nobody is signed in. */
  resendVerification: (email?: string) => Promise<{ ok: true }>;
};

export type AuthProviderComponent = ComponentType<{ children: ReactNode }>;

export type AuthService = AuthOperations & { AuthProvider: AuthProviderComponent };
