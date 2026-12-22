"use client";

import { createElement, useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, apiRequest } from "@/lib/api";
import {
  okResponseSchema,
  sessionResponseSchema,
  signInResponseSchema,
  tokenResponseSchema,
} from "@/schemas/contracts";
import { AuthContext } from "./context";
import { EmailNotVerifiedError } from "./errors";
import type { ActiveRole, User } from "@/types";
import type { AuthContextValue, AuthOperations, AuthProviderComponent } from "./types";
import { DUPLICATE_EMAIL_MESSAGE } from "./types";

async function getSession() {
  const data = await apiRequest("/v1/auth/session", undefined, sessionResponseSchema);
  return data.user;
}

export const HttpAuthProvider: AuthProviderComponent = ({ children }) => {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    let active = true;
    getSession()
      .then((sessionUser) => {
        if (active) setUser(sessionUser);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function onSessionExpired() {
      if (!active) return;
      setUser(null);
      queryClient.clear();
    }
    let active = true;
    window.addEventListener("auth:session-expired", onSessionExpired);
    return () => {
      active = false;
      window.removeEventListener("auth:session-expired", onSessionExpired);
    };
  }, [queryClient]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(""), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const setSessionUser = useCallback(
    (next: User | null) => {
      setUser(next);
      queryClient.clear();
    },
    [queryClient],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      toastMessage,
      async signIn(email, password) {
        try {
          const data = await apiRequest(
            "/v1/auth/sign-in",
            {
              method: "POST",
              body: JSON.stringify({ email, password }),
            },
            signInResponseSchema,
          );
          setSessionUser(data.user);
          setToastMessage(`Signed in as ${data.user.email}`);
          return true;
        } catch (error) {
          if (error instanceof ApiError) {
            if (error.code === "INVALID_CREDENTIALS") {
              throw new Error("Email or password is wrong.");
            }
            if (error.code === "EMAIL_NOT_VERIFIED") {
              throw new EmailNotVerifiedError();
            }
            if (error.code === "EMAIL_TAKEN") {
              throw new Error("This email already has an account.");
            }
          }
          throw error;
        }
      },
      signOut: () => {
        setSessionUser(null);
        setToastMessage("Signed out");
        void apiRequest("/v1/auth/sign-out", { method: "POST" }).catch(() => undefined);
      },
      setActiveRole(role: ActiveRole) {
        void apiRequest(
          "/v1/me/active-role",
          {
            method: "PATCH",
            body: JSON.stringify({ role }),
          },
          signInResponseSchema,
        )
          .then((data) => {
            setSessionUser(data.user);
          })
          .catch(() => undefined);
      },
      markEmailVerified: () => {
        void getSession()
          .then((sessionUser) => {
            if (sessionUser) setSessionUser(sessionUser);
            setToastMessage("Email verified");
          })
          .catch(() => undefined);
      },
      async registerSeeker(input) {
        try {
          const data = await apiRequest(
            "/v1/auth/register/seeker",
            {
              method: "POST",
              body: JSON.stringify({ ...input, acceptTerms: true }),
            },
            signInResponseSchema,
          );
          // Sign-up never signs in: the account must verify its email first.
          setToastMessage(`Check ${data.user.email} for your verification link`);
          return true;
        } catch (error) {
          if (error instanceof ApiError && error.code === "EMAIL_TAKEN") {
            throw new Error(DUPLICATE_EMAIL_MESSAGE);
          }
          if (error instanceof ApiError && error.status === 409) {
            throw new Error(DUPLICATE_EMAIL_MESSAGE);
          }
          throw error;
        }
      },
      async registerEmployer(input) {
        try {
          const data = await apiRequest(
            "/v1/auth/register",
            {
              method: "POST",
              body: JSON.stringify({ ...input, role: "employer", acceptTerms: true }),
            },
            signInResponseSchema,
          );
          // Sign-up never signs in: the account must verify its email first.
          setToastMessage(`Check ${data.user.email} for your verification link`);
          return true;
        } catch (error) {
          if (error instanceof ApiError && error.code === "EMAIL_TAKEN") {
            throw new Error(DUPLICATE_EMAIL_MESSAGE);
          }
          if (error instanceof ApiError && error.status === 409) {
            throw new Error(DUPLICATE_EMAIL_MESSAGE);
          }
          throw error;
        }
      },
      async addRole(role) {
        await apiRequest(
          "/v1/me/roles",
          {
            method: "POST",
            body: JSON.stringify({ role }),
          },
          okResponseSchema,
        );
        const sessionUser = await getSession();
        setSessionUser(sessionUser);
      },
    }),
    [isLoading, setSessionUser, toastMessage, user],
  );

  return createElement(AuthContext.Provider, { value }, children);
};

export const requestPasswordReset: AuthOperations["requestPasswordReset"] = async (email) => {
  await apiRequest(
    "/v1/auth/password-reset/request",
    {
      method: "POST",
      body: JSON.stringify({ email }),
    },
    okResponseSchema,
  );
  return { ok: true };
};

export const resetPassword: AuthOperations["resetPassword"] = async (token, newPassword) => {
  try {
    await apiRequest(
      "/v1/auth/password-reset/confirm",
      {
        method: "POST",
        body: JSON.stringify({ token, newPassword }),
      },
      okResponseSchema,
    );
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError && error.status === 410) return { ok: false, reason: "expired" };
    throw error;
  }
};

export const verifyEmail: AuthOperations["verifyEmail"] = async (token) => {
  try {
    const data = await apiRequest(
      "/v1/auth/email-verification/confirm",
      {
        method: "POST",
        body: JSON.stringify({ token }),
      },
      tokenResponseSchema,
    );
    return { ok: true, user: data.user };
  } catch (error) {
    if (error instanceof ApiError && error.status === 410) return { ok: false, reason: "expired" };
    throw error;
  }
};

export const resendVerification: AuthOperations["resendVerification"] = async (email) => {
  await apiRequest(
    "/v1/auth/email-verification/resend",
    {
      method: "POST",
      body: JSON.stringify(email ? { email } : {}),
    },
    okResponseSchema,
  );
  return { ok: true };
};
