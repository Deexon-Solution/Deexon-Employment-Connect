import { employerProfiles, employerRatings } from "@/mocks/employer";
import { employers } from "@/mocks/seeker";
import { mockUsers } from "@/mocks/users";
import { getMockSession } from "@/services/mock-session";
import type { BusinessSetupInput, Employer, EmployerProfile } from "@/types";

const profiles = new Map(employerProfiles.map((profile) => [profile.id, structuredClone(profile)]));
const newProfileIds = new Map<string, string>();

export function employerSession() {
  const session = getMockSession();
  if (session?.activeRole !== "employer") {
    throw new Error("Sign in with your employer profile to continue.");
  }
  return session;
}

export function myEmployer() {
  const { userId } = employerSession();
  const id =
    mockUsers.find((user) => user.id === userId)?.employerProfileId ?? newProfileIds.get(userId);
  return id ? profiles.get(id) : undefined;
}

export function requireEmployer() {
  const profile = myEmployer();
  if (!profile) {
    throw new Error("Set up your business profile first.");
  }
  return profile;
}

export function addProfile(input: BusinessSetupInput) {
  const { userId } = employerSession();
  const profile: EmployerProfile = {
    ...input,
    id: `emp-${crypto.randomUUID()}`,
    verificationStatus: "NOT_SUBMITTED",
    documents: [],
    averageRating: 0,
    reviewCount: 0,
  };
  profiles.set(profile.id, profile);
  newProfileIds.set(userId, profile.id);
  return profile;
}

export function profileSnapshot(profile: EmployerProfile): EmployerProfile {
  return structuredClone({ ...profile, ...employerRatings(profile.id) });
}

export function syncPublicEmployer(profile: EmployerProfile) {
  const index = employers.findIndex((item) => item.id === profile.id);
  if (index === -1 && profile.verificationStatus !== "VERIFIED") {
    return;
  }
  const publicProfile: Employer = {
    id: profile.id,
    name: profile.businessName,
    description: profile.description,
    location: profile.city,
    verificationStatus:
      profile.verificationStatus === "VERIFIED" || profile.verificationStatus === "REJECTED"
        ? profile.verificationStatus
        : "PENDING",
    ...employerRatings(profile.id),
  };
  if (index === -1) {
    employers.push(publicProfile);
  } else {
    Object.assign(employers[index], publicProfile);
  }
}
