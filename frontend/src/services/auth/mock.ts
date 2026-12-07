"use client";

import { createElement, useEffect, useMemo, useState } from "react";
import { mockUsers } from "@/mocks/users";
import { AUTH_DELAY_MS } from "@/lib/constants";
import { readMockSession, setMockSession } from "@/services/mock-session";
import { AuthContext } from "./context";
import type { ActiveRole, User } from "@/types";
import type { AuthContextValue, AuthOperations, AuthProviderComponent } from "./types";

const storedUsers = new Map(mockUsers.map((user) => [user.id, user]));
const wait = <T>(value: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), AUTH_DELAY_MS));

export const MockAuthProvider: AuthProviderComponent = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    const session = readMockSession();
    if (session) {
      const stored = storedUsers.get(session.userId);
      if (stored) {
        setMockSession(session);
        window.setTimeout(() => setUser({ ...stored, activeRole: session.activeRole }), 0);
      } else {
        setMockSession(null);
      }
    }
    window.setTimeout(() => setLoading(false), 0);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(""), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  function persist(next: User | null) {
    setUser(next);
    setMockSession(next ? { userId: next.id, activeRole: next.activeRole } : null);
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      toastMessage,
      async signIn(email, password) {
        const found = mockUsers.find(
          (item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password,
        );
        if (!found) return false;
        persist({ ...found });
        setToastMessage(`Signed in as ${found.email}`);
        return true;
      },
      signOut: () => {
        persist(null);
        setToastMessage("Signed out");
      },
      setActiveRole(role: ActiveRole) {
        if (user?.roles.includes(role)) persist({ ...user, activeRole: role });
      },
      markEmailVerified: () => {
        if (user) {
          persist({ ...user, emailVerified: true });
          setToastMessage("Email verified");
        }
      },
      async registerSeeker(input) {
        const id = `usr-${Date.now()}`;
        const next: User = {
          id,
          email: input.email,
          roles: ["seeker"],
          activeRole: "seeker",
          emailVerified: false,
          seekerProfile: {
            id: `profile-${id}`,
            userId: id,
            fullName: input.fullName,
            phone: input.phone,
            email: input.email,
            location: "",
            needsAccommodation: false,
            accommodationSharing: "either",
            maxDistanceKind: "km",
            maxDistanceKm: 0,
            availableFrom: "",
            education: "",
            experience: "",
            skills: [],
            preferredCategories: [],
            documents: [],
          },
        };
        storedUsers.set(id, { ...next, password: input.password });
        persist(next);
        setToastMessage(`Signed in as ${next.email}`);
        return true;
      },
    }),
    [isLoading, toastMessage, user],
  );

  return createElement(AuthContext.Provider, { value }, children);
};

export const requestPasswordReset: AuthOperations["requestPasswordReset"] = async (email) => {
  void email;
  return wait({ ok: true } as const);
};

export const resetPassword: AuthOperations["resetPassword"] = async (token, newPassword) => {
  void newPassword;
  if (!token || token === "expired") return wait({ ok: false, reason: "expired" } as const);
  return wait({ ok: true } as const);
};

export const verifyEmail: AuthOperations["verifyEmail"] = async (token) => {
  if (!token || token === "expired") return wait({ ok: false, reason: "expired" } as const);
  return wait({ ok: true } as const);
};

export const resendVerification: AuthOperations["resendVerification"] = async () =>
  wait({ ok: true } as const);
