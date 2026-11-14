"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { mockUsers } from "@/mocks/users";
import type { ActiveRole, User } from "@/types";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  toastMessage: string;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => void;
  setActiveRole: (role: ActiveRole) => void;
  verifyEmail: () => void;
  registerSeeker: (input: { fullName: string; email: string; phone: string; password: string }) => Promise<boolean>;
};
const AuthContext = createContext<AuthContextValue | null>(null);
const storageKey = "deexon-mock-session";
const storedUsers = new Map(mockUsers.map((user) => [user.id, user]));

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState("");
  useEffect(() => {
    const raw = sessionStorage.getItem(storageKey);
    if (raw) {
      try {
        const session = JSON.parse(raw) as { userId: string; activeRole: ActiveRole };
        const stored = storedUsers.get(session.userId);
        if (stored) window.setTimeout(() => setUser({ ...stored, activeRole: session.activeRole }), 0);
        else sessionStorage.removeItem(storageKey);
      } catch {
        sessionStorage.removeItem(storageKey);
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
    if (!next) sessionStorage.removeItem(storageKey);
    else {
      // MOCK ONLY: replaced by an HttpOnly cookie session from the API
      sessionStorage.setItem(storageKey, JSON.stringify({ userId: next.id, activeRole: next.activeRole }));
    }
  }
  const value = useMemo<AuthContextValue>(() => ({
    user, isLoading, toastMessage,
    async signIn(email, password) {
      const found = mockUsers.find((item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password);
      if (!found) return false;
      persist({ ...found });
      setToastMessage(`Signed in as ${found.email}`);
      return true;
    },
    signOut: () => {
      persist(null);
      setToastMessage("Signed out");
    },
    setActiveRole(role) {
      if (user?.roles.includes(role)) persist({ ...user, activeRole: role });
    },
    verifyEmail: () => {
      if (user) {
        persist({ ...user, emailVerified: true });
        setToastMessage("Email verified");
      }
    },
    async registerSeeker(input) {
      const id = `usr-${Date.now()}`;
      const next: User = { id, email: input.email, roles: ["seeker"], activeRole: "seeker", emailVerified: false, seekerProfile: { id: `profile-${id}`, userId: id, fullName: input.fullName, phone: input.phone, email: input.email, location: "", needsAccommodation: false, accommodationSharing: "either", maxDistanceKind: "km", maxDistanceKm: 0, availableFrom: "", education: "", experience: "", skills: [], preferredCategories: [], documents: [] } };
      storedUsers.set(id, { ...next, password: input.password });
      persist(next);
      setToastMessage(`Signed in as ${next.email}`);
      return true;
    },
  }), [isLoading, toastMessage, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
