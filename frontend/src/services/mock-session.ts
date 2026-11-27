import type { ActiveRole } from "@/types";

export type MockSession = { userId: string; activeRole: ActiveRole };

const storageKey = "deexon-mock-session";
let currentSession: MockSession | null = null;

export function getMockSession() {
  return currentSession;
}

export function readMockSession(): MockSession | null {
  if (typeof window === "undefined") {
    return currentSession;
  }
  const raw = window.sessionStorage.getItem(storageKey);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<MockSession>;
    if (typeof parsed.userId !== "string" || typeof parsed.activeRole !== "string") {
      return null;
    }
    return parsed as MockSession;
  } catch {
    return null;
  }
}

export function setMockSession(session: MockSession | null) {
  currentSession = session;
  if (typeof window === "undefined") {
    return;
  }
  if (!session) {
    window.sessionStorage.removeItem(storageKey);
    return;
  }
  window.sessionStorage.setItem(storageKey, JSON.stringify(session));
}
